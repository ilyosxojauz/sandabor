import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { notify } from '@/features/notifications/store';

export async function POST(request:Request,{params}:{params:Promise<{id:string}>}){
 if(process.env.NODE_ENV==='production')return Response.json({error:'Maxfiy dalillar uchun ishlab chiqarish ombori sozlanmagan.'},{status:503});
 if(request.headers.get('origin')!==new URL(request.url).origin)return Response.json({error:'So‘rov manbasi tekshirilmadi.'},{status:403});
 const {id}=await params;const session=await getSession();const db=getDatabase();if(!session?.user||!db)return Response.json({error:'Hisobga kiring.'},{status:401});
 const initial=await db.dispute.findFirst({where:{id,status:{in:['OPEN','IN_REVIEW']},agreement:{status:'DISPUTED',offer:{OR:[{senderId:session.user.id},{ownerId:session.user.id}]}}},select:{id:true}});if(!initial)return Response.json({error:'Nizo topilmadi yoki ruxsat yo‘q.'},{status:404});
 const length=Number(request.headers.get('content-length'));if(!length||length>6_000_000)return Response.json({error:'Rasm 5 MB dan oshmasin.'},{status:413});
 let filePath='';
 try{const data=await request.formData();const file=data.get('file');const detail=String(data.get('detail')??'').trim();
  if(!(file instanceof File)||file.size>5_000_000||!['image/jpeg','image/png','image/webp'].includes(file.type)||detail.length<10||detail.length>3000)return Response.json({error:'JPEG, PNG yoki WebP (5 MB gacha) va kamida 10 belgili izoh kiriting.'},{status:400});
  const input=sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:25_000_000,animated:false});const meta=await input.metadata();if(!['jpeg','png','webp'].includes(meta.format??''))return Response.json({error:'Rasm formati noto‘g‘ri.'},{status:400});
  const bytes=await input.rotate().resize({width:2000,height:2000,fit:'inside',withoutEnlargement:true}).webp({quality:82}).toBuffer();
  const name=randomUUID()+'.webp';const dir=path.join(process.cwd(),'.private-evidence');await mkdir(dir,{recursive:true});filePath=path.join(dir,name);await writeFile(filePath,bytes,{flag:'wx'});
  const record=await db.$transaction(async tx=>{const found=await tx.dispute.findUnique({where:{id},select:{agreementId:true}});if(!found)throw new Error('NOT_FOUND');await tx.$queryRaw`SELECT "id" FROM "Agreement" WHERE "id" = ${found.agreementId} FOR UPDATE`;
   const dispute=await tx.dispute.findFirst({where:{id,status:{in:['OPEN','IN_REVIEW']},agreement:{status:'DISPUTED',offer:{OR:[{senderId:session.user.id},{ownerId:session.user.id}]}}},include:{agreement:{include:{offer:{select:{senderId:true,ownerId:true}}}}}});if(!dispute)throw new Error('NOT_FOUND');
   if(await tx.disputeEvidence.count({where:{disputeId:id,imageName:{not:null}}})>=20)throw new Error('LIMIT');
   const evidence=await tx.disputeEvidence.create({data:{disputeId:id,actorId:session.user.id,detail,imageName:name}});
   await tx.agreementEvent.create({data:{agreementId:dispute.agreementId,actorId:session.user.id,kind:'EVIDENCE_IMAGE',detail:evidence.id}});
   await notify(tx,dispute.agreement.offer.senderId===session.user.id?dispute.agreement.offer.ownerId:dispute.agreement.offer.senderId,'Nizoga rasmli dalil qo‘shildi.','/agreements/'+dispute.agreementId,'dispute');
   return evidence;
  });return Response.json({id:record.id});
 }catch{if(filePath)await unlink(filePath).catch(()=>{});return Response.json({error:'Dalil yuklanmadi yoki nizo yopilgan.'},{status:400})}
}
