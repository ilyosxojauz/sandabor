"use server";
import { revalidatePath } from 'next/cache';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
export async function markNotificationRead(form:FormData){
 const session=await getSession();const db=getDatabase();if(!session?.user||!db)return;
 const id=String(form.get('id')??'');if(id.length<10||id.length>100)return;
 await db.notification.updateMany({where:{id,userId:session.user.id,readAt:null},data:{readAt:new Date()}});
 revalidatePath('/notifications');revalidatePath('/','layout');
}
