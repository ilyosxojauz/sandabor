"use server";
import { revalidatePath } from 'next/cache';
import { getSession } from '@/features/auth/session';
import { notify } from '@/features/notifications/store';
import { getDatabase } from '@/lib/database';

export async function moderateListing(form:FormData){
 const session=await getSession();const db=getDatabase();if(!session?.user||!db)throw new Error('Ruxsat yo‘q');
 const moderator=await db.user.findUnique({where:{id:session.user.id},select:{isModerator:true,emailVerified:true}});
 if(!moderator?.isModerator||!moderator.emailVerified)throw new Error('Ruxsat yo‘q');
 const id=String(form.get('id')??'');const action=String(form.get('action')??'');const reason=String(form.get('reason')??'').trim();
 if(!/^c[a-z0-9]{20,31}$/i.test(id)||!['approve','reject'].includes(action)||(action==='reject'&&(reason.length<10||reason.length>1000)))throw new Error('Ma’lumotlarni tekshiring');
 await db.$transaction(async tx=>{const result=await tx.listing.updateMany({where:{id,status:'PENDING_REVIEW',...(action==='approve'?{owner:{emailVerified:true,suspended:false}}:{})},data:{status:action==='approve'?'ACTIVE':'REJECTED',rejectionReason:action==='reject'?reason:null}});
 if(!result.count)throw new Error('E’lon holati o‘zgargan');await tx.adminAudit.create({data:{actorId:session.user.id,action:action==='approve'?'LISTING_APPROVE':'LISTING_REJECT',targetId:id,reason:action==='reject'?reason:'Moderatsiyada tasdiqlandi'}});const listing=await tx.listing.findUniqueOrThrow({where:{id},select:{ownerId:true}});await notify(tx,listing.ownerId,action==='approve'?'E’loningiz tasdiqlandi.':'E’loningiz ko‘rib chiqildi va rad etildi.','/my-listings','moderation');});
 revalidatePath('/');revalidatePath('/moderation');revalidatePath('/my-listings');revalidatePath('/listing/'+id);
}
