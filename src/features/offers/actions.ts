"use server";
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import type { Prisma } from '@/generated/prisma/client';
import { canContact } from '@/features/settings/contact';
import { notify } from '@/features/notifications/store';

export type ActionState={error:string};
const idSchema=z.string().min(10).max(100);
const text=(min:number,max:number)=>z.string().trim().min(min).max(max);
const inputSchema=z.object({listingId:idSchema,kind:z.enum(['BARTER','RENTAL']),offeredListingId:z.string().max(100),offeredDescription:text(3,2000),expectedDescription:z.string().trim().max(2000),rentalStart:z.string().max(10),rentalEnd:z.string().max(10),rentalTerms:z.string().trim().max(2000),rentalPrice:z.string().max(10),rentalPeriod:z.string().max(20),refundableDeposit:z.string().max(10),productValue:z.string().max(10),returnTerms:z.string().trim().max(2000),ack:z.boolean()});
const money=(value:string)=>{if(value==='')return null;if(!/^\d{1,10}$/.test(value))throw new Error('Ijara summasini tekshiring.');const n=Number(value);if(n>1_000_000_000)throw new Error('Ijara summasini tekshiring.');return n};
function date(value:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new Error('Ijara sanalarini kiriting.');const d=new Date(value+'T00:00:00.000Z');if(Number.isNaN(d.getTime())||d.toISOString().slice(0,10)!==value)throw new Error('Ijara sanasi noto‘g‘ri.');return d}
async function lockListing(tx:Prisma.TransactionClient,id:string){await tx.$queryRaw`SELECT "id" FROM "Listing" WHERE "id" = ${id} FOR UPDATE`}
async function verifiedUser(){const session=await getSession();const db=getDatabase();if(!session?.user||!db)return null;const user=await db.user.findUnique({where:{id:session.user.id},select:{id:true,emailVerified:true}});return user?.emailVerified?user:null}

export async function createOffer(_state:ActionState,form:FormData):Promise<ActionState>{
 const listingId=String(form.get('listingId')??'');const session=await getSession();
 if(!session?.user)redirect('/login?returnTo='+encodeURIComponent('/listing/'+listingId+'?action=offer'));
 const user=await verifiedUser();if(!user)return {error:'Taklif yuborish uchun email manzilingizni tasdiqlang.'};
 const db=getDatabase();if(!db)return {error:'Ma’lumotlar bazasi ulanmagan.'};
 const result=inputSchema.safeParse({listingId,kind:form.get('kind'),offeredListingId:form.get('offeredListingId')??'',offeredDescription:form.get('offeredDescription')??'',expectedDescription:form.get('expectedDescription')??'',rentalStart:form.get('rentalStart')??'',rentalEnd:form.get('rentalEnd')??'',rentalTerms:form.get('rentalTerms')??'',rentalPrice:form.get('rentalPrice')??'',rentalPeriod:form.get('rentalPeriod')??'',refundableDeposit:form.get('refundableDeposit')??'',productValue:form.get('productValue')??'',returnTerms:form.get('returnTerms')??'',ack:form.get('ack')==='on'});
 if(!result.success)return {error:'Taklif maydonlarini tekshiring.'};const input=result.data;
 let conversationId:string;
 try{conversationId=await db.$transaction(async tx=>{
  await lockListing(tx,input.listingId);
  const listing=await tx.listing.findUnique({where:{id:input.listingId},include:{owner:{select:{emailVerified:true}}}});
  if(!listing||listing.status!=='ACTIVE'||!listing.owner.emailVerified)throw new Error('E’lon hozir faol emas.');
  if(await tx.offer.findFirst({where:{status:'ACCEPTED',AND:[{OR:[{listingId:listing.id},{offeredListingId:listing.id}]},{OR:[{agreement:null},{agreement:{status:{notIn:['COMPLETED','CANCELLED']}}}]}]},select:{id:true}}))throw new Error('E’lon bo‘yicha kelishuv mavjud.');
  if(listing.ownerId!==user.id&&!(await canContact(tx,listing.ownerId,user.id)))throw new Error('Bu hisobga taklif yuborib bo‘lmaydi.');
  if(listing.ownerId===user.id)throw new Error('O‘z e’loningizga taklif yubora olmaysiz.');
  if((listing.type==='BARTER'&&input.kind!=='BARTER')||(listing.type==='RENTAL'&&input.kind!=='RENTAL')||(listing.type==='REQUEST'&&!listing.fulfillmentTypes.includes(input.kind)))throw new Error('Bu taklif turi e’lon shartlariga mos emas.');
  if(listing.type==='BARTER'&&input.expectedDescription.length<3)throw new Error('Nima olishni kutayotganingizni yozing.');
  if(input.offeredListingId){
   if(listing.type==='RENTAL')throw new Error('Bu taklif turi e’lon shartlariga mos emas.');
   await lockListing(tx,input.offeredListingId);
   const offered=await tx.listing.findFirst({where:{id:input.offeredListingId,ownerId:user.id,status:'ACTIVE',type:input.kind==='BARTER'?'BARTER':'RENTAL'}});
   if(!offered)throw new Error('Tanlangan e’lon sizga tegishli va faol bo‘lishi kerak.');
   if(await tx.offer.findFirst({where:{status:'ACCEPTED',AND:[{OR:[{listingId:offered.id},{offeredListingId:offered.id}]},{OR:[{agreement:null},{agreement:{status:{notIn:['COMPLETED','CANCELLED']}}}]}]},select:{id:true}}))throw new Error('Tanlangan buyum bo‘yicha kelishuv mavjud.');
  }
  let rentalStart:Date|null=null,rentalEnd:Date|null=null,rentalTerms:string|null=null,rentalPrice:number|null=null,rentalPeriod:'HOURLY'|'DAILY'|'WEEKLY'|'MONTHLY'|null=null,refundableDeposit:number|null=null,productValue:number|null=null,returnTerms:string|null=null;
  if(input.kind==='RENTAL'){
   rentalStart=date(input.rentalStart);rentalEnd=date(input.rentalEnd);if(input.rentalStart<new Date(Date.now()+5*60*60*1000).toISOString().slice(0,10))throw new Error('Ijara boshlanishi o‘tgan sanada bo‘lishi mumkin emas.');if(rentalEnd<rentalStart)throw new Error('Tugash sanasi boshlanishdan oldin bo‘lishi mumkin emas.');
   if(!input.ack)throw new Error('Ijara shartlarini o‘qib tasdiqlang.');
   if(listing.type==='RENTAL'){rentalPrice=listing.rentalPrice;rentalPeriod=listing.rentalPeriod;refundableDeposit=listing.refundableDeposit;productValue=listing.productValue;returnTerms=listing.returnTerms;rentalTerms=input.rentalTerms||null}
   else{rentalPrice=money(input.rentalPrice);refundableDeposit=money(input.refundableDeposit);productValue=money(input.productValue);if(!rentalPrice||!['HOURLY','DAILY','WEEKLY','MONTHLY'].includes(input.rentalPeriod)||input.returnTerms.length<10||input.rentalTerms.length<5)throw new Error('Ijara narxi, davri va qaytarish shartlarini to‘ldiring.');rentalPeriod=input.rentalPeriod as 'HOURLY'|'DAILY'|'WEEKLY'|'MONTHLY';returnTerms=input.returnTerms;rentalTerms=input.rentalTerms}
  }
  const offer=await tx.offer.create({data:{listingId:listing.id,senderId:user.id,ownerId:listing.ownerId,offeredListingId:input.offeredListingId||null,kind:input.kind,offeredDescription:input.offeredDescription,expectedDescription:input.expectedDescription||null,rentalStart,rentalEnd,rentalTerms,rentalPrice,rentalPeriod,refundableDeposit,productValue,returnTerms,senderAcknowledgedAt:input.kind==='RENTAL'?new Date():null,conversation:{create:{}}},include:{conversation:true}});
  await notify(tx,listing.ownerId,'E’loningizga yangi taklif keldi.','/messages/'+offer.conversation!.id,'offer',input.kind==='RENTAL'?'rental':'barter');
  return offer.conversation!.id;
 })}catch(e){const message=e instanceof Error?e.message:'';if(message.includes('Unique constraint')||message.includes('Offer_one_pending'))return {error:'Bu e’lon uchun kutilayotgan taklifingiz bor.'};if(message.startsWith('E’lon')||message.startsWith('O‘z')||message.startsWith('Bu taklif')||message.startsWith('Nima')||message.startsWith('Tanlangan')||message.startsWith('Ijara')||message.startsWith('Tugash'))return {error:message};return {error:'Taklif saqlanmadi. Qayta urinib ko‘ring.'}}
 revalidatePath('/offers');revalidatePath('/messages');revalidatePath('/notifications');revalidatePath('/','layout');redirect('/messages/'+conversationId);
}

export async function transitionOffer(_state:ActionState,form:FormData):Promise<ActionState>{
 const user=await verifiedUser();const db=getDatabase();if(!user||!db)return {error:'Amal uchun tasdiqlangan hisob kerak.'};
 const id=String(form.get('id')??'');const action=String(form.get('action')??'');
 if(!idSchema.safeParse(id).success||!['ACCEPT','DECLINE','WITHDRAW'].includes(action))return {error:'So‘rov noto‘g‘ri.'};
 try{await db.$transaction(async tx=>{
  const initial=await tx.offer.findUnique({where:{id},select:{listingId:true}});if(!initial)throw new Error('Taklif topilmadi.');
  await lockListing(tx,initial.listingId);
  const offer=await tx.offer.findUnique({where:{id},include:{listing:true,conversation:true}});if(!offer||offer.status!=='PENDING')throw new Error('Taklif holati allaqachon o‘zgargan.');
  const conversationHref=offer.conversation?'/messages/'+offer.conversation.id:'/offers';
  if(action==='WITHDRAW'){if(offer.senderId!==user.id)throw new Error('Bu amalga ruxsat yo‘q.');await tx.offer.update({where:{id},data:{status:'WITHDRAWN'}});await notify(tx,offer.ownerId,'Taklif yuboruvchi taklifni qaytarib oldi.',conversationHref,'offer',offer.kind==='RENTAL'?'rental':'barter');return}
  if(offer.ownerId!==user.id||offer.listing.ownerId!==user.id)throw new Error('Bu amalga ruxsat yo‘q.');
  if(action==='DECLINE'){await tx.offer.update({where:{id},data:{status:'DECLINED'}});await notify(tx,offer.senderId,'Taklifingiz rad etildi.',conversationHref,'offer',offer.kind==='RENTAL'?'rental':'barter');return}
  if(!(await canContact(tx,offer.ownerId,offer.senderId)))throw new Error('Bu taklifni hozir qabul qilib bo‘lmaydi.');
  if(offer.listing.status!=='ACTIVE')throw new Error('E’lon faol emas.');
  if(offer.kind==='RENTAL'&&(!offer.senderAcknowledgedAt||form.get('ack')!=='on'))throw new Error('Ijara shartlarini o‘qib tasdiqlang.');
  if(offer.offeredListingId){await lockListing(tx,offer.offeredListingId);const linked=await tx.listing.findFirst({where:{id:offer.offeredListingId,ownerId:offer.senderId,status:'ACTIVE'}});if(!linked)throw new Error('Taklifdagi buyum endi faol emas.');await tx.listing.update({where:{id:linked.id},data:{status:'PAUSED'}})}
  await tx.listing.update({where:{id:offer.listingId},data:{status:'PAUSED'}});
  const accepted=await tx.offer.update({where:{id},data:{status:'ACCEPTED',ownerAcknowledgedAt:offer.kind==='RENTAL'?new Date():null,agreement:{create:{rentalStart:offer.rentalStart,rentalEnd:offer.rentalEnd,rentalPrice:offer.rentalPrice,rentalPeriod:offer.rentalPeriod,refundableDeposit:offer.refundableDeposit,productValue:offer.productValue,returnTerms:offer.returnTerms,rentalTerms:offer.rentalTerms,events:{create:{actorId:user.id,kind:'CREATED'}}}}},include:{agreement:true}});
  await notify(tx,offer.senderId,'Taklifingiz qabul qilindi. Topshirishni tasdiqlang.','/agreements/'+accepted.agreement!.id,'agreement',offer.kind==='RENTAL'?'rental':'barter');
  await notify(tx,offer.ownerId,'Kelishuv yaratildi. Topshirishni tasdiqlang.','/agreements/'+accepted.agreement!.id,'agreement',offer.kind==='RENTAL'?'rental':'barter');
  const where={id:{not:id},status:'PENDING' as const,OR:[{listingId:offer.listingId},{offeredListingId:offer.listingId},...(offer.offeredListingId?[{listingId:offer.offeredListingId},{offeredListingId:offer.offeredListingId}]:[])]};
  const declined=await tx.offer.findMany({where,select:{senderId:true,conversation:{select:{id:true}}}});
  await tx.offer.updateMany({where,data:{status:'DECLINED'}});
  for(const item of declined)await notify(tx,item.senderId,'E’lon bo‘yicha boshqa taklif qabul qilindi.',item.conversation?'/messages/'+item.conversation.id:'/offers','offer');
 })}catch(e){const m=e instanceof Error?e.message:'';return {error:['Taklif topilmadi.','Taklif holati allaqachon o‘zgargan.','Bu amalga ruxsat yo‘q.','E’lon faol emas.','Ijara shartlarini o‘qib tasdiqlang.','Taklifdagi buyum endi faol emas.'].includes(m)?m:'Amal bajarilmadi. Qayta urinib ko‘ring.'}}
 const current=await db.offer.findUnique({where:{id},select:{listingId:true,conversation:{select:{id:true}}}});
 revalidatePath('/offers');revalidatePath('/messages');revalidatePath('/notifications');if(current?.conversation)revalidatePath('/messages/'+current.conversation.id);if(current)revalidatePath('/listing/'+current.listingId);revalidatePath('/','layout');return {error:''};
}

export async function sendMessage(_state:{error:string;sent:boolean},form:FormData):Promise<{error:string;sent:boolean}>{
 const user=await verifiedUser();const db=getDatabase();if(!user||!db)return {error:'Xabar yuborish uchun tasdiqlangan hisob kerak.',sent:false};
 const parsed=z.object({id:idSchema,body:text(1,3000)}).safeParse({id:form.get('id'),body:form.get('body')});if(!parsed.success)return {error:'Xabar 1–3000 ta belgidan iborat bo‘lsin.',sent:false};
 try{await db.$transaction(async tx=>{const conversation=await tx.conversation.findFirst({where:{id:parsed.data.id,offer:{OR:[{senderId:user.id},{ownerId:user.id}]}},select:{id:true,offer:{select:{senderId:true,ownerId:true}}}});if(!conversation||!(await canContact(tx,conversation.offer.senderId,conversation.offer.ownerId)))throw new Error('NOT_FOUND');await tx.message.create({data:{conversationId:conversation.id,senderId:user.id,body:parsed.data.body}});await tx.conversation.update({where:{id:conversation.id},data:{updatedAt:new Date()}});await notify(tx,conversation.offer.senderId===user.id?conversation.offer.ownerId:conversation.offer.senderId,'Sizga yangi xabar keldi.','/messages/'+conversation.id,'message')})}catch{return {error:'Xabar yuborilmadi yoki suhbatga ruxsat yo‘q.',sent:false}}
 revalidatePath('/messages');revalidatePath('/messages/'+parsed.data.id);revalidatePath('/notifications');revalidatePath('/','layout');return {error:'',sent:true};
}

export async function markRead(form:FormData){
 const session=await getSession();const user=session?.user;const db=getDatabase();if(!user||!db)return;const id=String(form.get('id')??'');if(!idSchema.safeParse(id).success)return;
 await db.message.updateMany({where:{conversationId:id,senderId:{not:user.id},readAt:null,conversation:{offer:{OR:[{senderId:user.id},{ownerId:user.id}]}}},data:{readAt:new Date()}});revalidatePath('/messages');revalidatePath('/messages/'+id);
}
