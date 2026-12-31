import 'server-only';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
export async function requireAdmin(){
 const db=getDatabase();const session=await getSession();if(!db||!session?.user)throw new Error('Ruxsat yo‘q');
 const actor=await db.user.findUnique({where:{id:session.user.id},select:{id:true,isAdmin:true,emailVerified:true,suspended:true}});
 if(!actor?.isAdmin||!actor.emailVerified||actor.suspended)throw new Error('Ruxsat yo‘q');return {db,actor};
}
