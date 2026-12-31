"use server";
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { getDatabase } from '@/lib/database';
import { getSession } from '@/features/auth/session';
import { isOverdue } from './overdue';
import type { Prisma } from '@/generated/prisma/client';
import { notify } from '@/features/notifications/store';

export type AgreementActionState={error:string;success:string};
const initialError=(error:string):AgreementActionState=>({error,success:''});
const idSchema=z.string().min(10).max(100);
async function userId(){const session=await getSession();return session?.user?.id??null}
const refresh=(id:string)=>{revalidatePath('/agreements/'+id);revalidatePath('/offers');revalidatePath('/messages');revalidatePath('/notifications');revalidatePath('/my-listings');revalidatePath('/my-rentals');revalidatePath('/','layout');revalidatePath('/moderation/disputes')};

async function restore(tx:Prisma.TransactionClient,listingId:string,currentAgreementId:string){
 const other=await tx.offer.findFirst({where:{status:'ACCEPTED',AND:[{OR:[{listingId},{offeredListingId:listingId}]},{OR:[{agreement:null},{agreement:{id:{not:currentAgreementId},status:{notIn:['COMPLETED','CANCELLED']}}}]}]},select:{id:true}});
 if(other)return;
 await tx.listing.updateMany({where:{id:listingId,status:'PAUSED',ownerPaused:false,owner:{emailVerified:true}},data:{status:'ACTIVE'}});
}
async function complete(tx:Prisma.TransactionClient,offer:{kind:'BARTER'|'RENTAL';listingId:string;offeredListingId:string|null;listing:{type:'BARTER'|'REQUEST'|'RENTAL'}},agreementId:string){
 const ids=[offer.listingId,...(offer.offeredListingId?[offer.offeredListingId]:[])].sort();
 for(const id of ids)await tx.$queryRaw`SELECT "id" FROM "Listing" WHERE "id" = ${id} FOR UPDATE`;
 if(offer.kind==='BARTER'){
  // Archived items stay archived; otherwise exchanged/requested items are complete.
  await tx.listing.updateMany({where:{id:{in:ids},status:{not:'ARCHIVED'}},data:{status:'COMPLETED'}});
 }else{
  if(offer.listing.type==='REQUEST')await tx.listing.updateMany({where:{id:offer.listingId,status:{not:'ARCHIVED'}},data:{status:'COMPLETED'}});
  else await restore(tx,offer.listingId,agreementId);
  if(offer.offeredListingId)await restore(tx,offer.offeredListingId,agreementId);
 }
}

export async function agreementAction(_state:AgreementActionState,form:FormData):Promise<AgreementActionState>{
 const actorId=await userId();const db=getDatabase();if(!actorId||!db)return initialError('Avval hisobingizga kiring.');
 const id=String(form.get('id')??'');const action=String(form.get('action')??'');
 if(!idSchema.safeParse(id).success||!['HANDOVER','RETURN','CANCEL','DISPUTE','EVIDENCE','CONFIRM_BACK'].includes(action))return initialError('So‘rov noto‘g‘ri.');
 const condition=String(form.get('condition')??'').trim();const evidence=String(form.get('evidence')??'').trim();const reason=String(form.get('reason')??'').trim();
 try{await db.$transaction(async tx=>{
  await tx.$queryRaw`SELECT "id" FROM "Agreement" WHERE "id" = ${id} FOR UPDATE`;
  const agreement=await tx.agreement.findFirst({where:{id,offer:{OR:[{senderId:actorId},{ownerId:actorId}]}},include:{offer:{include:{listing:{select:{type:true}}}},confirmations:true,dispute:true}});
  if(!agreement)throw new Error('Kelishuv topilmadi yoki ruxsat yo‘q.');
  const {offer}=agreement;const history=async(kind:string,detail?:string)=>{await tx.agreementEvent.create({data:{agreementId:id,actorId,kind,detail}})};
  const other=offer.ownerId===actorId?offer.senderId:offer.ownerId;const href='/agreements/'+id;
  if(action==='HANDOVER'||action==='RETURN'){
   if(action==='HANDOVER'&&agreement.status!=='HANDOVER_PENDING')throw new Error('Topshirish bosqichi yopilgan.');
   if(action==='RETURN'&&(offer.kind!=='RENTAL'||!['RENTAL_ACTIVE','RETURN_PENDING'].includes(agreement.status)))throw new Error('Qaytarishni hozir tasdiqlab bo‘lmaydi.');
   if(agreement.confirmations.some(c=>c.phase===action&&c.actorId===actorId))throw new Error('Bu bosqichni allaqachon tasdiqlagansiz.');
   if(offer.kind==='RENTAL'&&(condition.length<5||condition.length>1000||evidence.length<10||evidence.length>3000))throw new Error('Buyum holatini va dalil tafsilotlarini to‘ldiring.');
   await tx.agreementConfirmation.create({data:{agreementId:id,actorId,phase:action,condition:offer.kind==='RENTAL'?condition:null,evidence:offer.kind==='RENTAL'?evidence:null}});
   await history(action,offer.kind==='RENTAL'?`Holat: ${condition}\nDalil: ${evidence}`:undefined);
   await notify(tx,other,action==='HANDOVER'?'Topshirish tasdiqlandi. Kelishuvni tekshiring.':'Qaytarish tasdiqlandi. Kelishuvni tekshiring.',href,'agreement',offer.kind==='RENTAL'?'rental':'barter');
   const both=agreement.confirmations.some(c=>c.phase===action&&c.actorId!==actorId);
   if(both){if(action==='HANDOVER'&&offer.kind==='RENTAL')await tx.agreement.update({where:{id},data:{status:'RENTAL_ACTIVE'}});
    else{await complete(tx,offer,id);await tx.agreement.update({where:{id},data:{status:'COMPLETED'}});await history('COMPLETED')}}
   else if(action==='RETURN')await tx.agreement.update({where:{id},data:{status:'RETURN_PENDING'}});
   return;
  }
  if(action==='CANCEL'){
   if(agreement.status!=='HANDOVER_PENDING'||agreement.confirmations.some(c=>c.phase==='HANDOVER'))throw new Error('Topshirish boshlangan: muammo uchun nizo oching.');
   if(reason.length<10||reason.length>2000)throw new Error('Bekor qilish sababini kamida 10 belgi bilan yozing.');
   const ids=[offer.listingId,...(offer.offeredListingId?[offer.offeredListingId]:[])].sort();for(const listingId of ids){await tx.$queryRaw`SELECT "id" FROM "Listing" WHERE "id" = ${listingId} FOR UPDATE`;await restore(tx,listingId,id)}
   await tx.agreement.update({where:{id},data:{status:'CANCELLED'}});await history('CANCELLED',reason);await notify(tx,other,'Kelishuv bekor qilindi.',href,'agreement',offer.kind==='RENTAL'?'rental':'barter');return;
  }
  if(action==='DISPUTE'){
   const handoverStarted=agreement.confirmations.some(c=>c.phase==='HANDOVER');
   if(['CANCELLED','DISPUTED'].includes(agreement.status)||agreement.dispute||(!handoverStarted&&!isOverdue(agreement.status,offer.kind,agreement.rentalEnd)))throw new Error('Nizo bu bosqichda ochilmaydi.');
   if(!['OVERDUE','MISSING','STOLEN','OTHER'].includes(reason)||evidence.length<10||evidence.length>3000)throw new Error('Nizo turini va dalil tafsilotlarini to‘ldiring.');
   const ids=[offer.listingId,...(offer.offeredListingId?[offer.offeredListingId]:[])].sort();for(const listingId of ids){await tx.$queryRaw`SELECT "id" FROM "Listing" WHERE "id" = ${listingId} FOR UPDATE`;await tx.listing.updateMany({where:{id:listingId,status:'ACTIVE'},data:{status:'PAUSED'}})}
   const opened=await tx.dispute.create({data:{agreementId:id,openedBy:actorId,reason,evidence:{create:{actorId,detail:evidence}}},include:{evidence:true}});
   await tx.agreement.update({where:{id},data:{status:'DISPUTED'}});await history('DISPUTED',reason);await history('EVIDENCE',opened.evidence[0].id);await notify(tx,other,'Kelishuv bo‘yicha nizo ochildi.',href,'dispute');return;
  }
  if(action==='EVIDENCE'){
   if(agreement.status!=='DISPUTED'||!agreement.dispute||agreement.dispute.status==='RESOLVED')throw new Error('Nizoga hozir dalil qo‘shib bo‘lmaydi.');
   if(evidence.length<10||evidence.length>3000)throw new Error('Dalil tafsilotlarini 10–3000 belgi bilan yozing.');
   const submitted=await tx.disputeEvidence.create({data:{disputeId:agreement.dispute.id,actorId,detail:evidence}});await history('EVIDENCE',submitted.id);await notify(tx,other,'Nizoga yangi dalil qo‘shildi.',href,'dispute');return;
  }
  if(action==='CONFIRM_BACK'){
   const itemOwner=offer.listing.type==='REQUEST'?offer.senderId:offer.ownerId;
   if(actorId!==itemOwner||offer.kind!=='RENTAL'||agreement.status!=='DISPUTED'||agreement.dispute?.status!=='RESOLVED'||agreement.dispute.outcome!=='RETURNED'||agreement.dispute.ownerConfirmedAt||form.get('ack')!=='on')throw new Error('Buyum qaytganini tasdiqlashga ruxsat yo‘q.');
   await complete(tx,offer,id);await tx.dispute.update({where:{id:agreement.dispute.id},data:{ownerConfirmedAt:new Date()}});await tx.agreement.update({where:{id},data:{status:'COMPLETED'}});await history('ITEM_BACK_CONFIRMED','Buyum egasi qaytganini va foydalanishga tayyorligini tasdiqladi.');await notify(tx,other,'Buyum egasi qaytganini tasdiqladi; kelishuv yakunlandi.',href,'agreement',offer.kind==='RENTAL'?'rental':'barter');return;
  }
 })}catch(e){const m=e instanceof Error?e.message:'';const safe=['Kelishuv topilmadi yoki ruxsat yo‘q.','Topshirish bosqichi yopilgan.','Qaytarishni hozir tasdiqlab bo‘lmaydi.','Bu bosqichni allaqachon tasdiqlagansiz.','Buyum holatini va dalil tafsilotlarini to‘ldiring.','Topshirish boshlangan: muammo uchun nizo oching.','Bekor qilish sababini kamida 10 belgi bilan yozing.','Nizo bu bosqichda ochilmaydi.','Nizo turini va dalil tafsilotlarini to‘ldiring.','Nizoga hozir dalil qo‘shib bo‘lmaydi.','Dalil tafsilotlarini 10–3000 belgi bilan yozing.','Buyum qaytganini tasdiqlashga ruxsat yo‘q.'];return initialError(safe.includes(m)?m:'Amal bajarilmadi. Qayta urinib ko‘ring.')}
 refresh(id);return {error:'',success:'Ma’lumot saqlandi.'};
}

export async function moderateDispute(_state:AgreementActionState,form:FormData):Promise<AgreementActionState>{
 const actorId=await userId();const db=getDatabase();if(!actorId||!db)return initialError('Ruxsat yo‘q.');
 const mod=await db.user.findUnique({where:{id:actorId},select:{isModerator:true,emailVerified:true}});if(!mod?.isModerator||!mod.emailVerified)return initialError('Ruxsat yo‘q.');
 const id=String(form.get('id')??'');const action=String(form.get('action')??'');const decision=String(form.get('decision')??'').trim();const outcome=String(form.get('outcome')??'');
 if(!idSchema.safeParse(id).success||!['REVIEW','RESOLVE','REOPEN'].includes(action)||((action==='RESOLVE'||action==='REOPEN')&&(decision.length<10||decision.length>3000))||(action==='RESOLVE'&&!['RETURNED','UNRESOLVED','NEEDS_INFO'].includes(outcome)))return initialError('Holat yoki qarorni tekshiring.');
 let agreementId='';
 try{await db.$transaction(async tx=>{const initial=await tx.dispute.findUnique({where:{id},select:{agreementId:true}});if(!initial)throw new Error('Nizo topilmadi.');await tx.$queryRaw`SELECT "id" FROM "Agreement" WHERE "id" = ${initial.agreementId} FOR UPDATE`;await tx.$queryRaw`SELECT "id" FROM "Dispute" WHERE "id" = ${id} FOR UPDATE`;const dispute=await tx.dispute.findUnique({where:{id},include:{agreement:{include:{offer:{select:{ownerId:true,senderId:true,kind:true}}}}}});if(!dispute||(dispute.status==='RESOLVED'&&!(action==='REOPEN'&&(dispute.outcome===null||['UNRESOLVED','RETURNED'].includes(dispute.outcome))&&!dispute.ownerConfirmedAt))||(action==='REOPEN'&&dispute.status!=='RESOLVED')||(action==='REVIEW'&&dispute.status!=='OPEN')||[dispute.agreement.offer.ownerId,dispute.agreement.offer.senderId].includes(actorId)||(action==='RESOLVE'&&outcome==='RETURNED'&&dispute.agreement.offer.kind!=='RENTAL'))throw new Error('Ruxsat yoki nizo holati noto‘g‘ri.');
 agreementId=dispute.agreementId;const selection=(action==='REOPEN'?'NEEDS_INFO':outcome) as 'RETURNED'|'UNRESOLVED'|'NEEDS_INFO';const hasDecision=action!=='REVIEW';
 await tx.dispute.update({where:{id},data:{status:action==='REVIEW'||selection==='NEEDS_INFO'?'IN_REVIEW':'RESOLVED',...(hasDecision?{decision,moderatorId:actorId,outcome:selection}:{})}});
 if(hasDecision)await tx.disputeDecision.create({data:{disputeId:id,actorId,outcome:selection,reason:decision}});
 await tx.agreementEvent.create({data:{agreementId,actorId,kind:action==='REVIEW'?'MOD_REVIEW':'MOD_DECISION',detail:hasDecision?decision:null}});
 await tx.adminAudit.create({data:{actorId,action:'DISPUTE_'+action,targetId:id,reason:hasDecision?decision:'Nizo ko‘rib chiqishga olindi.'}});
 const href='/agreements/'+agreementId;for(const participant of [dispute.agreement.offer.ownerId,dispute.agreement.offer.senderId])await notify(tx,participant,action==='REVIEW'?'Moderator nizoni ko‘rib chiqmoqda.':selection==='NEEDS_INFO'?'Moderator qo‘shimcha ma’lumot so‘radi.':'Nizo bo‘yicha moderator qarori yozildi.',href,'dispute','moderation')
 })}catch{return initialError('Nizo holati o‘zgargan yoki ruxsat yo‘q.')}
 refresh(agreementId);return {error:'',success:'Qaror saqlandi. Buyum holati avtomatik ochilmaydi.'};
}
