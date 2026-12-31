import { notFound, redirect } from 'next/navigation';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { CreateForm } from '@/features/listings/CreateForm';
import { VerifyNotice } from '@/features/auth/VerifyNotice';
import { mailConfigured } from '@/lib/mail';
import Link from 'next/link';

export default async function EditPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const session=await getSession();
 if(!session?.user)redirect('/login?returnTo='+encodeURIComponent('/my-listings/'+id+'/edit'));
 const db=getDatabase();if(!db)return <p>Ma’lumotlar bazasi sozlanmagan.</p>;
 const listing=await db.listing.findFirst({where:{id,ownerId:session.user.id,status:{notIn:['ARCHIVED','COMPLETED']}}});if(!listing)notFound();
 const agreement=await db.offer.findFirst({where:{status:'ACCEPTED',AND:[{OR:[{listingId:id},{offeredListingId:id}]},{OR:[{agreement:null},{agreement:{status:{notIn:['COMPLETED','CANCELLED']}}}]}]},select:{id:true}});
 if(agreement)return <div className="create-page"><h1 className="page-title">E’lonni tahrirlash</h1><p>Bu buyum bo‘yicha qabul qilingan kelishuv mavjud. E’lonni hozir tahrirlab bo‘lmaydi.</p><Link className="text-action" href="/offers">Kelishuvni ko‘rish</Link></div>;
 if(!session.user.emailVerified)return <VerifyNotice email={session.user.email} returnTo={'/my-listings/'+id+'/edit'} mailAvailable={mailConfigured()}/>;
 return <div className="create-page"><h1 className="page-title">E’lonni tahrirlash</h1><p>O‘zgarishlar qayta tekshiruvga yuboriladi.</p><CreateForm type={listing.type} initial={listing}/></div>;
}
