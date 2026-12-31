import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { mailConfigured } from '@/lib/mail';
import { VerifyNotice } from '@/features/auth/VerifyNotice';
import { OfferForm } from '@/features/offers/OfferForm';
import { publicListingWhere } from '@/features/listings/public-data';
export const dynamic='force-dynamic';

export default async function OfferPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const db=getDatabase();if(!db)notFound();const listing=await db.listing.findFirst({where:{AND:[{id},publicListingWhere]},select:{id:true,type:true,title:true,description:true,category:true,locationId:true,condition:true,imageUrls:true,exchangeWanted:true,acceptsOther:true,fulfillmentTypes:true,requestedPeriod:true,rentalPrice:true,rentalPeriod:true,refundableDeposit:true,productValue:true,returnTerms:true,availability:true,createdAt:true,owner:{select:{name:true}}}});if(!listing)notFound();
 const session=await getSession();if(!session?.user)redirect('/login?returnTo='+encodeURIComponent('/listing/'+id+'?action=offer'));
 const isOwner=await db.listing.findFirst({where:{id,ownerId:session.user.id},select:{id:true}});
 const ownListings=await db.listing.findMany({where:{ownerId:session.user.id,status:'ACTIVE',type:{in:['BARTER','RENTAL']}},select:{id:true,title:true,type:true}});
 return <div className="create-page"><Link href={'/listing/'+id} className="text-action">E’longa qaytish</Link><h1 className="page-title">{listing.title}: taklif</h1>{isOwner?<p>O‘z e’loningizga taklif yubora olmaysiz.</p>:!session.user.emailVerified?<VerifyNotice email={session.user.email} returnTo={'/listing/'+id+'?action=offer'} mailAvailable={mailConfigured()}/>:<OfferForm listing={{...listing,createdAt:listing.createdAt.toISOString()}} ownListings={ownListings}/>}</div>;
}
