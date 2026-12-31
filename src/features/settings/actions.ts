"use server";
import { z } from 'zod';
import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAuth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { getLocation } from '@/features/location/locations';
import { notificationLabels } from './preferences';

const profile=z.object({
 name:z.string().trim().min(2).max(100),displayName:z.string().trim().max(80),
 phone:z.string().trim().regex(/^(?:|\+?[0-9 ()-]{7,23})$/),
 bio:z.string().trim().max(500),locationId:z.string().max(25),
});

export async function saveSettings(_:string,form:FormData){
 const db=getDatabase();
 const session=await getSession();
 if(!db||!session?.user)return 'Hisobingizga kiring.';
 const userId=session.user.id;
 try {
  switch(form.get('section')){
   case 'profile': {
    const parsed=profile.safeParse(Object.fromEntries(form));
    if(!parsed.success)return 'Profil maydonlarini tekshiring.';
    const {name,...data}=parsed.data;
    const avatar=form.get('avatar');
    let image:string|null|undefined=form.get('removeAvatar')==='on'?null:undefined;
    if(avatar instanceof File&&avatar.size){
     if(avatar.size>700_000||!['image/jpeg','image/png','image/webp'].includes(avatar.type))return 'JPEG, PNG yoki WebP rasm 700 KB gacha bo?lishi kerak.';
     const bytes=await sharp(Buffer.from(await avatar.arrayBuffer()),{limitInputPixels:10_000_000}).rotate().resize(160,160,{fit:'cover'}).webp({quality:75}).toBuffer();
     image='data:image/webp;base64,'+bytes.toString('base64');
    }
    if(data.locationId&&!getLocation(data.locationId))return 'Mavjud hududni tanlang.';
    await db.$transaction([
     db.user.update({where:{id:userId},data:{name,image}}),
     db.userSettings.upsert({where:{userId},create:{userId,...data},update:data}),
    ]);
    break;
   }
   case 'privacy': {
    const data={profilePublic:form.get('profilePublic')==='on',phonePublic:form.get('phonePublic')==='on',locationPublic:form.get('locationPublic')==='on'};
    await db.userSettings.upsert({where:{userId},create:{userId,...data},update:data});
    break;
   }
   case 'notifications': {
    const data={mutedEvents:Object.keys(notificationLabels).filter(key=>form.get(key)!=='on')};
    await db.userSettings.upsert({where:{userId},create:{userId,...data},update:data});
    break;
   }
   default:return 'Sozlama topilmadi.';
  }
 }catch{return 'Sozlamalarni saqlab bo‘lmadi.';}
 revalidatePath('/settings');revalidatePath('/profile');revalidatePath('/people/'+userId);
 return 'Sozlandi.';
}

export async function changeBlock(_:string,form:FormData){
 const db=getDatabase();const session=await getSession();const id=form.get('id');const operation=form.get('operation');
 if(!db||!session?.user||typeof id!=='string'||! /^[a-zA-Z0-9_-]{1,100}$/.test(id)||id===session.user.id||!['block','unblock'].includes(String(operation)))return 'So‘rov bajarilmadi.';
 const userId=session.user.id;
 if(operation==='block'&&!(await db.user.findUnique({where:{id},select:{id:true}})))return 'Hisob topilmadi.';
 await db.userSettings.upsert({where:{userId},update:{},create:{userId}});
 if(operation==='block')await db.$executeRaw`UPDATE "UserSettings" SET "blockedIds"=array_append("blockedIds", ${id}) WHERE "userId"=${userId} AND NOT ${id}=ANY("blockedIds")`;
 else await db.$executeRaw`UPDATE "UserSettings" SET "blockedIds"=array_remove("blockedIds", ${id}) WHERE "userId"=${userId}`;
 revalidatePath('/settings');
 return operation==='block'?'Hisob bloklandi.':'Blok olib tashlandi.';
}

export async function revokeDevice(form:FormData){
 const session=await getSession();const db=getDatabase();const id=form.get('id');
 if(!db||!session?.user||typeof id!=='string'||id===session.session.id)return;
 await db.session.deleteMany({where:{id,userId:session.user.id}});
 revalidatePath('/settings');
}

export async function closeAccount(_:string,form:FormData){
 const session=await getSession();const db=getDatabase();const auth=getAuth();const password=form.get('password');
 if(!session?.user||!db||!auth||form.get('confirm')!=='on'||typeof password!=='string'||password.length<1||password.length>128)return 'Joriy parolni kiriting va amalni tasdiqlang.';
 const id=session.user.id;const now=Date.now();const key='close-account:'+id;
 try{
  const rows=await db.$queryRaw<{count:number}[]>`
   INSERT INTO "RateLimit" (id,key,count,"lastRequest") VALUES (${randomUUID()},${key},1,${BigInt(now)})
   ON CONFLICT (key) DO UPDATE SET count=CASE WHEN "RateLimit"."lastRequest"<${BigInt(now-900_000)} THEN 1 ELSE LEAST("RateLimit".count+1,6) END,
    "lastRequest"=CASE WHEN "RateLimit"."lastRequest"<${BigInt(now-900_000)} THEN EXCLUDED."lastRequest" ELSE "RateLimit"."lastRequest" END RETURNING count
  `;
  if(rows[0].count>5)return 'Urinishlar soni oshdi. 15 daqiqadan so‘ng urinib ko‘ring.';
  const verified=await auth.api.verifyPassword({headers:await headers(),body:{password}});
  if(!verified.status)return 'Parolni tekshiring.';
  await db.$transaction(async tx=>{
   const account=await tx.user.findUnique({where:{id},select:{isAdmin:true,isModerator:true,suspended:true}});
   if(!account||account.isAdmin||account.isModerator||account.suspended)throw new Error('ROLE');
   if(await tx.offer.count({where:{OR:[{ownerId:id},{senderId:id}],AND:[{OR:[{status:'PENDING'},{status:'ACCEPTED',OR:[{agreement:null},{agreement:{status:{notIn:['COMPLETED','CANCELLED']}}}]}]}]}}))throw new Error('OPEN');
   // Keep completed agreement references and erase account/profile identifiers.
   await tx.user.update({where:{id},data:{name:'O‘chirilgan hisob',email:randomUUID()+'@deleted.invalid',emailVerified:false,suspended:true,image:null}});
   await tx.listing.updateMany({where:{ownerId:id,status:{not:'COMPLETED'}},data:{status:'ARCHIVED'}});
   await tx.session.deleteMany({where:{userId:id}});await tx.account.deleteMany({where:{userId:id}});
   await tx.userSettings.deleteMany({where:{userId:id}});await tx.notification.deleteMany({where:{userId:id}});
   await tx.verification.deleteMany({where:{identifier:session.user.email}});
  },{isolationLevel:'Serializable'});
 }catch(error){return error instanceof Error&&error.message==='OPEN'?'Avval ochiq taklif va kelishuvlarni yakunlang.':'Hisobni yopib bo‘lmadi. Parol va hisob holatini tekshiring.';}
 redirect('/');
}
