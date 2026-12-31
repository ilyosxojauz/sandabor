import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { markNotificationRead } from '@/features/notifications/actions';
export const dynamic='force-dynamic';
export default async function NotificationsPage(){
 const session=await getSession();if(!session?.user)redirect('/login?returnTo=%2Fnotifications');const db=getDatabase();if(!db)return <div className="location-empty">Bildirishnomalarni yuklab bo‘lmadi.</div>;
 const items=await db.notification.findMany({where:{userId:session.user.id},orderBy:{createdAt:'desc'},take:100});
 return <div className="activity-page"><h1 className="page-title">Bildirishnomalar</h1><p>Yangi bildirishnomalarni ko‘rish uchun sahifani yangilang.</p>{items.length===0?<div className="location-empty">Hozircha bildirishnomalar yo‘q.</div>:items.map(item=><article className="activity-card notification-row" key={item.id}><div><strong>{item.text}</strong><p>{item.readAt?'O‘qilgan':'Yangi'} · {item.createdAt.toISOString().slice(0,16).replace('T',' ')} UTC</p><Link className="text-action" href={item.href}>Ko‘rish</Link></div>{!item.readAt&&<form action={markNotificationRead}><input type="hidden" name="id" value={item.id}/><button className="ui-button ui-button--secondary">O‘qilgan deb belgilash</button></form>}</article>)}</div>;
}
