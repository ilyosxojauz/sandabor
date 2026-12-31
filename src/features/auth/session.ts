import 'server-only';
import { headers } from 'next/headers';
import { getAuth } from '@/lib/auth';
import { getDatabase } from '@/lib/database';

export async function getSession(){
 const auth=getAuth();
 if(!auth)return null;
 try { const session=await auth.api.getSession({headers:await headers()});if(!session?.user)return null;const db=getDatabase();const user=await db?.user.findUnique({where:{id:session.user.id},select:{suspended:true}});return user&&!user.suspended?session:null; } catch { return null; }
}
