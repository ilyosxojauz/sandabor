import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { OfferControls } from '@/features/offers/OfferControls';
import { OfferSummary, offerStatus } from '@/features/offers/OfferSummary';
import { MessageForm } from '@/features/offers/MessageForm';
import { canContact } from '@/features/settings/contact';
import { BlockControl } from '@/features/settings/SettingsForms';
import { markRead } from '@/features/offers/actions';
export const dynamic='force-dynamic';

export default async function ConversationPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const session=await getSession();if(!session?.user)redirect('/login?returnTo='+encodeURIComponent('/messages/'+id));const db=getDatabase();if(!db)notFound();
 const conversation=await db.conversation.findFirst({where:{id,offer:{OR:[{senderId:session.user.id},{ownerId:session.user.id}]}},include:{offer:{include:{listing:{select:{title:true}},offeredListing:{select:{title:true}},sender:{select:{name:true}},owner:{select:{name:true}},agreement:{select:{id:true}}}},messages:{include:{sender:{select:{name:true}}},orderBy:{createdAt:'asc'}}}});
 if(!conversation)notFound();const offer=conversation.offer;const otherId=offer.senderId===session.user.id?offer.ownerId:offer.senderId;const [canSend,settings]=await Promise.all([canContact(db,session.user.id,otherId),db.userSettings.findUnique({where:{userId:session.user.id},select:{blockedIds:true}})]);const unread=conversation.messages.some(m=>m.senderId!==session.user.id&&!m.readAt);
 return <div className="activity-page"><Link href="/messages" className="text-action">← Barcha suhbatlar</Link><h1 className="page-title">{offer.listing.title}</h1><p>{offer.senderId===session.user.id?offer.owner.name:offer.sender.name} · {offerStatus[offer.status]}</p><article className="activity-card"><OfferSummary offer={offer}/>{offer.agreement&&<Link className="ui-button ui-button--secondary" href={"/agreements/"+offer.agreement.id}>Kelishuv</Link>}{offer.status==='PENDING'&&<OfferControls id={offer.id} isOwner={offer.ownerId===session.user.id} isSender={offer.senderId===session.user.id} rental={offer.kind==='RENTAL'}/>}</article><section className="message-thread" aria-label="Suhbat xabarlari"><h2>Xabarlar</h2>{conversation.messages.length===0?<p>Hali xabarlar yo‘q. Suhbatni boshlang.</p>:conversation.messages.map(m=><article key={m.id} className={m.senderId===session.user.id?'message-own':'message-other'}><strong>{m.senderId===session.user.id?'Siz':m.sender.name}</strong><p>{m.body}</p><small>{m.createdAt.toISOString().slice(0,16).replace('T',' ')} UTC</small></article>)}</section>{unread&&<form action={markRead}><input type="hidden" name="id" value={id}/><button className="text-action">Xabarlarni o‘qilgan deb belgilash</button></form>}{canSend?<MessageForm id={id}/>:<p>Bu suhbatga yangi xabar yuborib bo‘lmaydi.</p>}<BlockControl id={otherId} blocked={settings?.blockedIds.includes(otherId)}/><p className="demo-note">Xabarlar avtomatik yangilanmaydi. Yangi xabarlarni ko‘rish uchun sahifani yangilang.</p></div>;
}
