import { randomUUID, createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';

export async function POST(request:Request){
 if(process.env.NODE_ENV==='production')return Response.json({error:'Ishlab chiqarish uchun rasm ombori sozlanmagan.'},{status:503});
 const origin=request.headers.get('origin');
 if(!origin || origin!==new URL(request.url).origin)return Response.json({error:'So‘rov manbasi tekshirilmadi.'},{status:403});
 const session=await getSession();if(!session?.user)return Response.json({error:'Avval hisobga kiring.'},{status:401});
 const db=getDatabase();const user=await db?.user.findUnique({where:{id:session.user.id},select:{emailVerified:true}});
 if(!user?.emailVerified)return Response.json({error:'Email manzilingizni tasdiqlang.'},{status:403});
 const length=Number(request.headers.get('content-length'));
 if(!length||length>6_000_000)return Response.json({error:'Rasm 5 MB dan oshmasin.'},{status:413});
 try{
  const form=await request.formData();const file=form.get('file');
  if(!(file instanceof File)||file.size>5_000_000||!['image/jpeg','image/png','image/webp'].includes(file.type))return Response.json({error:'JPEG, PNG yoki WebP rasmini tanlang (5 MB gacha).'}, {status:400});
  const image=sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:25_000_000,animated:false});
  const metadata=await image.metadata();
  if(!['jpeg','png','webp'].includes(metadata.format??''))return Response.json({error:'Rasm formati noto‘g‘ri.'},{status:400});
  const data=await image.rotate().resize({width:2000,height:2000,fit:'inside',withoutEnlargement:true}).webp({quality:82}).toBuffer();
  const name=createHash('sha256').update(session.user.id).digest('hex')+'-'+randomUUID()+'.webp';const dir=path.join(process.cwd(),'.local-uploads');
  await mkdir(dir,{recursive:true});await writeFile(path.join(dir,name),data,{flag:'wx'});
  return Response.json({url:'/api/uploads/'+name});
 }catch{return Response.json({error:'Rasm yuklanmadi. Boshqa rasm bilan qayta urinib ko‘ring.'},{status:400})}
}
