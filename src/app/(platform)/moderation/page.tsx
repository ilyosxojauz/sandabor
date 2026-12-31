import { notFound, redirect } from 'next/navigation';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { getLocation } from '@/features/location/locations';
import { moderateListing } from '@/features/listings/moderation';
import Link from 'next/link';

export default async function ModerationPage(){
 const session=await getSession();if(!session?.user)redirect('/login?returnTo=%2Fmoderation');
 const db=getDatabase();if(!db)notFound();const user=await db.user.findUnique({where:{id:session.user.id},select:{isModerator:true,emailVerified:true}});if(!user?.isModerator||!user.emailVerified)notFound();
 const items=await db.listing.findMany({where:{status:'PENDING_REVIEW'},include:{owner:{select:{name:true}}},orderBy:{createdAt:'asc'}});
 return <div className="create-page"><h1 className="page-title">E’lonlarni tekshirish</h1><p><Link href="/moderation/disputes" className="text-action">Nizolar</Link></p><p>{items.length?'Tekshiruvni kutayotgan e’lonlar.':'Tekshiruvni kutayotgan e’lon yo‘q.'}</p>{items.map(item=><article className="moderation-item" key={item.id}><h2>{item.title}</h2><p>{item.type} · {item.owner.name} · {getLocation(item.locationId)?.label} · {item.category} · {item.condition}</p><p>{item.description}</p>{item.exchangeWanted&&<p>Almashtirish: {item.exchangeWanted}. {item.acceptsOther?'Boshqa takliflar qabul qilinadi.':'Boshqa takliflar ko‘rsatilmagan.'}</p>}{item.type==='REQUEST'&&<p>Taklif turlari: {item.fulfillmentTypes.join(', ')}. {item.requestedPeriod}</p>}{item.type==='RENTAL'&&<p>Ijara: {item.rentalPrice} so‘m / {item.rentalPeriod}; mavjudlik: {item.availability}; garov: {item.refundableDeposit??'ko‘rsatilmagan'}; qiymat: {item.productValue??'ko‘rsatilmagan'}; qaytarish: {item.returnTerms}</p>}<div className="moderation-images">{item.imageUrls.map(url=><a href={url} target="_blank" rel="noreferrer" key={url}><img src={url} alt={item.title}/></a>)}</div><form action={moderateListing}><input type="hidden" name="id" value={item.id}/><button name="action" value="approve" className="ui-button ui-button--primary">Tasdiqlash</button></form><form action={moderateListing}><input type="hidden" name="id" value={item.id}/><label>Rad etish sababi<textarea name="reason" required minLength={10} maxLength={1000}/></label><button name="action" value="reject" className="ui-button ui-button--secondary">Rad etish</button></form></article>)}</div>;
}
