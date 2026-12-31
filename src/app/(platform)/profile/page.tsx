import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Avatar } from '@/components/ui/Avatar';
import { getSession } from '@/features/auth/session';
import { SignOutButton } from '@/features/auth/SignOutButton';
import { VerifyNotice } from '@/features/auth/VerifyNotice';
import { mailConfigured } from '@/lib/mail';
import { getDatabase } from '@/lib/database';
import { eventLabels } from '@/features/agreements/labels';
import { getLocation } from '@/features/location/locations';

export default async function Profile(){
 const session=await getSession();if(!session?.user)redirect('/login?returnTo=%2Fprofile');
 const db=getDatabase();if(!db)return <p>Profilni yuklab bo‘lmadi.</p>;
 const id=session.user.id;
 const participant={OR:[{senderId:id},{ownerId:id}]};
 const [user,listings,completed,events]=await Promise.all([
  db.user.findUnique({where:{id},select:{isAdmin:true,isModerator:true,emailVerified:true,settings:true}}),
  db.listing.findMany({where:{ownerId:id},select:{id:true,title:true,status:true},orderBy:{updatedAt:'desc'},take:5}),
  db.agreement.findMany({where:{status:'COMPLETED',offer:participant},select:{id:true,updatedAt:true,offer:{select:{listing:{select:{title:true}}}}},orderBy:{updatedAt:'desc'},take:5}),
  db.agreementEvent.findMany({where:{agreement:{offer:participant}},select:{id:true,kind:true,agreementId:true,createdAt:true},orderBy:[{createdAt:'desc'},{id:'desc'}],take:10}),
 ]);
 const settings=user?.settings;
 return <div className="activity-page"><h1 className="page-title">Profil</h1>
 {!session.user.emailVerified&&<VerifyNotice email={session.user.email} returnTo="/profile" mailAvailable={mailConfigured()}/>}
 <article className="activity-card"><Avatar src={session.user.image??undefined}/><h2>{settings?.displayName||session.user.name}</h2><p>{session.user.email} · {session.user.emailVerified?'Tasdiqlangan':'Tasdiqlanmagan'}</p>{settings?.phone&&<p>{settings.phone}</p>}{settings?.bio&&<p>{settings.bio}</p>}{settings?.locationId&&<p>{getLocation(settings.locationId)?.label}</p>}
 <div className="category-subnav"><Link href="/settings#edit">Profilni tahrirlash</Link>{settings?.profilePublic&&session.user.emailVerified&&<Link href={'/people/'+id}>Ommaviy profilni ko‘rish</Link>}{user?.emailVerified&&user.isAdmin&&<Link href="/admin">Boshqaruv</Link>}{user?.emailVerified&&user.isModerator&&<Link href="/moderation">Moderatsiya</Link>}</div></article>
 <article className="activity-card"><h2>Oxirgi e’lonlarim</h2>{listings.length?listings.map(item=><p key={item.id}>{item.title}</p>):<p>E’lon yo‘q.</p>}<Link className="text-action" href="/my-listings">Barcha e’lonlarim</Link></article>
 <article className="activity-card"><h2>Yakunlangan kelishuvlar</h2>{completed.length?completed.map(item=><p key={item.id}><Link href={'/agreements/'+item.id}>{item.offer.listing.title}</Link></p>):<p>Yakunlangan kelishuv yo‘q.</p>}</article>
 <article className="activity-card"><h2>Oxirgi kelishuv amallari</h2>{events.length?events.map(event=><p key={event.id}><Link href={'/agreements/'+event.agreementId}>{eventLabels[event.kind]??'Kelishuv yangilandi'}</Link> · <time dateTime={event.createdAt.toISOString()}>{event.createdAt.toLocaleDateString('uz-UZ',{timeZone:'Asia/Tashkent'})}</time></p>):<p>Faollik hali yo‘q.</p>}</article><SignOutButton/></div>;
}
