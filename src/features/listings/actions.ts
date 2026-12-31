"use server";
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { access } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { listingInputSchema } from './validation';

export type CreateState={error:string};
export async function createListing(_state:CreateState, form:FormData):Promise<CreateState>{
 const session=await getSession();
 const id=String(form.get('id')??'');
 if(!session?.user) redirect('/login?returnTo='+encodeURIComponent(id?'/my-listings':'/create/barter'));
 const db=getDatabase(); if(!db)return {error:'Ma’lumotlar bazasi sozlanmagan.'};
 const user=await db.user.findUnique({where:{id:session.user.id},select:{emailVerified:true}});
 if(!user?.emailVerified)return {error:'E’lon berish uchun email manzilingizni tasdiqlang.'};
 const type=String(form.get('type')??'');
 const raw={type,title:form.get('title'),description:form.get('description'),category:form.get('category'),locationId:form.get('locationId'),condition:form.get('condition'),imageUrls:form.getAll('imageUrls'),exchangeWanted:form.get('exchangeWanted'),acceptsOther:form.get('acceptsOther')==='on',fulfillmentTypes:form.getAll('fulfillmentTypes'),requestedPeriod:String(form.get('requestedPeriod')??''),rentalPrice:Number(form.get('rentalPrice')),rentalPeriod:form.get('rentalPeriod'),refundableDeposit:form.get('refundableDeposit')?Number(form.get('refundableDeposit')):undefined,productValue:form.get('productValue')?Number(form.get('productValue')):undefined,returnTerms:form.get('returnTerms'),availability:form.get('availability')};
 const parsed=listingInputSchema.safeParse(raw);
 if(!parsed.success)return {error:'Maydonlarni tekshiring: nom kamida 5, tavsif kamida 20 ta belgidan iborat bo‘lsin va e’lon shartlari to‘ldirilsin.'};
 const input=parsed.data;
 // An upload URL cannot be used to attach another account's image.
 for(const url of input.imageUrls){
  const name=url.split('/').pop()!;
  if(!name.startsWith(createHash('sha256').update(session.user.id).digest('hex')+'-'))return {error:'Rasmga kirish huquqingiz yo‘q.'};
  try{await access(path.join(process.cwd(),'.local-uploads',name))}catch{return {error:'Rasm topilmadi. Uni qayta yuklang.'}}
 }
 const common={type:input.type,title:input.title,description:input.description,category:input.category,locationId:input.locationId,condition:input.condition,imageUrls:input.imageUrls,status:'PENDING_REVIEW' as const,rejectionReason:null,exchangeWanted:null as string|null,acceptsOther:null as boolean|null,fulfillmentTypes:[] as ('BARTER'|'RENTAL')[],requestedPeriod:null as string|null,rentalPrice:null as number|null,rentalPeriod:null as 'HOURLY'|'DAILY'|'WEEKLY'|'MONTHLY'|null,refundableDeposit:null as number|null,productValue:null as number|null,returnTerms:null as string|null,availability:null as string|null};
 const data={...common,...(input.type==='BARTER'?{exchangeWanted:input.exchangeWanted,acceptsOther:input.acceptsOther}:input.type==='REQUEST'?{fulfillmentTypes:input.fulfillmentTypes,requestedPeriod:input.requestedPeriod||null}:{rentalPrice:input.rentalPrice,rentalPeriod:input.rentalPeriod,refundableDeposit:input.refundableDeposit??null,productValue:input.productValue??null,returnTerms:input.returnTerms,availability:input.availability})};
 try{
  if(id){
   const result=await db.$transaction(async tx=>{await tx.$queryRaw`SELECT "id" FROM "Listing" WHERE "id" = ${id} FOR UPDATE`;const agreement=await tx.offer.findFirst({where:{status:'ACCEPTED',AND:[{OR:[{listingId:id},{offeredListingId:id}]},{OR:[{agreement:null},{agreement:{status:{notIn:['COMPLETED','CANCELLED']}}}]}]},select:{id:true}});if(agreement)return {count:0};return tx.listing.updateMany({where:{id,ownerId:session.user.id,type:input.type,status:{in:['DRAFT','PENDING_REVIEW','ACTIVE','PAUSED','REJECTED']}},data:{...data,ownerPaused:false}})});
   if(result.count!==1)return {error:'E’lon topilmadi yoki faol kelishuv sababli uni tahrirlash mumkin emas.'};
  }else await db.listing.create({data:{...data,ownerId:session.user.id}});
 }catch{return {error:'E’lon saqlanmadi. Baza ulanishini tekshiring va qayta urinib ko‘ring.'}}
 revalidatePath('/');revalidatePath('/my-listings');if(id)revalidatePath('/listing/'+id);
 redirect('/my-listings');
}

export async function changeListingStatus(form:FormData){
 const session=await getSession();if(!session?.user)redirect('/login?returnTo=%2Fmy-listings');
 const id=String(form.get('id')??'');const action=String(form.get('action')??'');
 if(!/^c[a-z0-9]{20,31}$/i.test(id)||!['PAUSED','ARCHIVED','RESUME'].includes(action))return;
 const db=getDatabase();if(!db)return;
 await db.$transaction(async tx=>{await tx.$queryRaw`SELECT "id" FROM "Listing" WHERE "id" = ${id} FOR UPDATE`;const listing=await tx.listing.findFirst({where:{id,ownerId:session.user.id}});if(!listing)return;
  if(action==='PAUSED'&&['ACTIVE','PAUSED'].includes(listing.status))await tx.listing.update({where:{id},data:{status:'PAUSED',ownerPaused:true}});
  if(action==='ARCHIVED'&&!['ARCHIVED','COMPLETED'].includes(listing.status))await tx.listing.update({where:{id},data:{status:'ARCHIVED',ownerPaused:true}});
  if(action==='RESUME'&&listing.status==='PAUSED'){const locked=await tx.offer.findFirst({where:{status:'ACCEPTED',AND:[{OR:[{listingId:id},{offeredListingId:id}]},{OR:[{agreement:null},{agreement:{status:{notIn:['COMPLETED','CANCELLED']}}}]}]},select:{id:true}});const user=await tx.user.findUnique({where:{id:session.user.id},select:{emailVerified:true}});if(!locked&&user?.emailVerified)await tx.listing.update({where:{id},data:{status:'ACTIVE',ownerPaused:false}})}
 });
 revalidatePath('/');revalidatePath('/listing/'+id);revalidatePath('/my-listings');
}
