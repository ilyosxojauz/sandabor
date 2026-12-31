import 'server-only';
import type { Prisma } from '@/generated/prisma/client';
import type { NotificationEvent } from '@/features/settings/preferences';

export async function notify(tx:Prisma.TransactionClient,userId:string,text:string,href:string,event:NotificationEvent,...related:NotificationEvent[]){
 const preferences=await tx.userSettings.findUnique({where:{userId},select:{mutedEvents:true}});
 if([event,...related].some(key=>preferences?.mutedEvents.includes(key)))return;
 await tx.notification.create({data:{userId,text,href}});
}
