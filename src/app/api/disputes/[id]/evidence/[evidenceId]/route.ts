import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';

export async function GET(_request:Request,{params}:{params:Promise<{id:string;evidenceId:string}>}){
 const {id,evidenceId}=await params;const session=await getSession();const db=getDatabase();if(!session?.user||!db)return new Response(null,{status:404});
 const user=await db.user.findUnique({where:{id:session.user.id},select:{isModerator:true,emailVerified:true}});
 const evidence=await db.disputeEvidence.findFirst({where:{id:evidenceId,disputeId:id,...(user?.isModerator&&user.emailVerified?{}:{dispute:{agreement:{offer:{OR:[{ownerId:session.user.id},{senderId:session.user.id}]}}}})},select:{imageName:true}});
 if(!evidence?.imageName||!/^[a-f0-9-]{36}\.webp$/i.test(evidence.imageName))return new Response(null,{status:404});
 try{return new Response(await readFile(path.join(process.cwd(),'.private-evidence',evidence.imageName)),{headers:{'Content-Type':'image/webp','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}})}catch{return new Response(null,{status:404})}
}
