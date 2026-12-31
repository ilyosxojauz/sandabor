"use server";
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from './access';
const input=z.object({id:z.string().min(1).max(100),action:z.enum(['suspend','restore']),reason:z.string().trim().min(10).max(1000)});
export async function changeAccount(form:FormData){
 const {db,actor}=await requireAdmin();const parsed=input.parse({id:form.get('id'),action:form.get('action'),reason:form.get('reason')});
 if(parsed.id===actor.id)throw new Error('O‘z hisobingizni o‘zgartira olmaysiz');
 await db.$transaction(async tx=>{
  const target=await tx.user.findUnique({where:{id:parsed.id},select:{isAdmin:true,suspended:true}});if(!target||target.isAdmin||target.suspended===(parsed.action==='suspend'))throw new Error('Holatni o‘zgartirib bo‘lmadi');
  const changed=await tx.user.updateMany({where:{id:parsed.id,isAdmin:false,suspended:target.suspended},data:{suspended:parsed.action==='suspend'}});if(changed.count!==1)throw new Error('Holat o‘zgargan');
  if(parsed.action==='suspend')await tx.session.deleteMany({where:{userId:parsed.id}});
  await tx.adminAudit.create({data:{actorId:actor.id,action:parsed.action==='suspend'?'USER_SUSPEND':'USER_RESTORE',targetId:parsed.id,reason:parsed.reason}});
 });revalidatePath('/admin');revalidatePath('/');
}
