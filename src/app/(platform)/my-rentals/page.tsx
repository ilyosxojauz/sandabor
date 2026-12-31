import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { agreementLabels } from '@/features/agreements/labels';
import { isOverdue } from '@/features/agreements/overdue';
export const dynamic='force-dynamic';

export default async function MyRentals(){
 const session=await getSession();if(!session?.user)redirect('/login?returnTo=%2Fmy-rentals');const db=getDatabase();if(!db)return <div className="location-empty">Ma’lumotlar bazasi ulanmagan.</div>;
 const agreements=await db.agreement.findMany({where:{offer:{kind:'RENTAL',OR:[{ownerId:session.user.id},{senderId:session.user.id}]}},include:{offer:{include:{listing:{select:{title:true}}}},confirmations:{where:{phase:'RETURN'},select:{id:true}}},orderBy:{createdAt:'desc'}});
 return <div className="activity-page"><h1 className="page-title">Ijaralarim</h1><p>Qabul qilingan ijara kelishuvlari.</p>{agreements.length===0?<div className="location-empty"><h2>Hozircha ijaralar yo‘q</h2><Link href="/ijara">Ijaralarni ko‘rish</Link></div>:agreements.map(a=><Link className="rental-row" href={'/agreements/'+a.id} key={a.id}><strong>{a.offer.listing.title}</strong><span>{agreementLabels[a.status]}{isOverdue(a.status,a.offer.kind,a.rentalEnd,undefined,a.confirmations.length===2)&&' · Muddati o‘tgan'}</span><small>{a.rentalStart?.toISOString().slice(0,10)} — {a.rentalEnd?.toISOString().slice(0,10)}</small></Link>)}</div>;
}
