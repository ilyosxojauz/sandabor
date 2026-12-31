import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { OfferControls } from '@/features/offers/OfferControls';
import { OfferSummary, offerStatus } from '@/features/offers/OfferSummary';
export const dynamic='force-dynamic';

export default async function OffersPage(){
 const session=await getSession();if(!session?.user)redirect('/login?returnTo=%2Foffers');const db=getDatabase();if(!db)return <div className="location-empty">Ma’lumotlar bazasi ulanmagan.</div>;
 const offers=await db.offer.findMany({where:{OR:[{senderId:session.user.id},{ownerId:session.user.id}]},include:{listing:{select:{title:true}},offeredListing:{select:{title:true}},sender:{select:{name:true}},owner:{select:{name:true}},conversation:{select:{id:true}},agreement:{select:{id:true}}},orderBy:{createdAt:'desc'}});
 return <div className="activity-page"><h1 className="page-title">Takliflar</h1><p>Yuborgan va qabul qilgan takliflaringiz.</p>{offers.length===0?<div className="location-empty"><h2>Hozircha takliflar yo‘q</h2><p>E’lonlarni ko‘rib, egasiga taklif yuborishingiz mumkin.</p><Link href="/barter">E’lonlarni ko‘rish</Link></div>:offers.map(offer=><article className="activity-card" key={offer.id}><div className="activity-card-header"><div><span>{offer.senderId===session.user.id?'Yuborilgan':'Kelgan'} · {offer.kind==='BARTER'?'Barter':'Ijara'}</span><h2>{offer.listing.title}</h2><p>{offer.senderId===session.user.id?offer.owner.name:offer.sender.name}</p></div><strong>{offerStatus[offer.status]}</strong></div><OfferSummary offer={offer}/><div className="activity-actions">{offer.agreement&&<Link className="ui-button ui-button--secondary" href={"/agreements/"+offer.agreement.id}>Kelishuv</Link>}{offer.conversation&&<Link className="ui-button ui-button--secondary" href={'/messages/'+offer.conversation.id}>Suhbatni ochish</Link>}{offer.status==='PENDING'&&<OfferControls id={offer.id} isOwner={offer.ownerId===session.user.id} isSender={offer.senderId===session.user.id} rental={offer.kind==='RENTAL'}/>}</div></article>)}</div>;
}
