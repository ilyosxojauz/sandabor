import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { publicListingWhere } from '@/features/listings/public-data';

export async function GET(_request:Request,{params}:{params:Promise<{name:string}>}){
 const {name}=await params;
 if(!/^[a-f0-9]{64}-[a-f0-9-]{36}\.webp$/i.test(name))return new Response(null,{status:404});
 const db=getDatabase();if(!db)return new Response(null,{status:503});
 const session=await getSession();
 const isOwner=session?.user && name.startsWith(createHash('sha256').update(session.user.id).digest('hex')+'-');
 const user=session?.user?await db.user.findUnique({where:{id:session.user.id},select:{isModerator:true,emailVerified:true}}):null;
 const isPublic=await db.listing.findFirst({where:{AND:[publicListingWhere,{imageUrls:{has:'/api/uploads/'+name}}]},select:{id:true}});
 if(!isOwner&&!(user?.isModerator&&user.emailVerified)&&!isPublic)return new Response(null,{status:404});
 try{return new Response(await readFile(path.join(process.cwd(),'.local-uploads',name)),{headers:{'Content-Type':'image/webp','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})}catch{return new Response(null,{status:404})}
}
