import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { offerStatus } from '@/features/offers/OfferSummary';
export const dynamic='force-dynamic';

export default async function MessagesPage(){
 const session=await getSession();if(!session?.user)redirect('/login?returnTo=%2Fmessages');const db=getDatabase();if(!db)return <div className="location-empty">Ma’lumotlar bazasi ulanmagan.</div>;
 const conversations=await db.conversation.findMany({where:{offer:{OR:[{senderId:session.user.id},{ownerId:session.user.id}]}},include:{offer:{include:{listing:{select:{title:true}},sender:{select:{name:true}},owner:{select:{name:true}}}},messages:{orderBy:{createdAt:'desc'},take:1},_count:{select:{messages:{where:{readAt:null,senderId:{not:session.user.id}}}}}},orderBy:{updatedAt:'desc'}});
 return <div className="activity-page"><h1 className="page-title">Xabarlar</h1><p>Suhbatlar faqat taklif ishtirokchilariga ko‘rinadi. Yangi xabarlarni ko‘rish uchun sahifani yangilang.</p>{conversations.length===0?<div className="location-empty"><h2>Hozircha suhbatlar yo‘q</h2><p>E’longa taklif yuborganingizda suhbat shu yerda paydo bo‘ladi.</p><Link href="/barter">E’lonlarni ko‘rish</Link></div>:<div className="conversation-list">{conversations.map(c=><Link key={c.id} href={'/messages/'+c.id}><div><strong>{c.offer.listing.title}</strong><p>{c.offer.senderId===session.user.id?c.offer.owner.name:c.offer.sender.name} · {offerStatus[c.offer.status]}</p><small>{c.messages[0]?.body??'Suhbat boshlandi'}</small></div>{c._count.messages>0&&<span>Yangi xabar</span>}</Link>)}</div>}</div>;
}
