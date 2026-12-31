import 'server-only';
import type { Prisma } from '@/generated/prisma/client';
export async function canContact(tx:Prisma.TransactionClient,a:string,b:string){
 const accounts=await tx.user.findMany({where:{id:{in:[a,b]},suspended:false},select:{id:true,settings:{select:{blockedIds:true}}}});
 return accounts.length===2&&accounts.every(user=>!user.settings?.blockedIds.includes(user.id===a?b:a));
}
