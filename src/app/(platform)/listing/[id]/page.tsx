import { notFound } from 'next/navigation';
import { listings } from '@/features/discovery/data';
import { ListingDetail } from '@/features/discovery/ListingDetail';
import { RealDetail } from '@/features/listings/RealDetail';
import { getDatabase } from '@/lib/database';
import { getSession } from '@/features/auth/session';
import { mailConfigured } from '@/lib/mail';
import { publicListingWhere } from '@/features/listings/public-data';
export const dynamic = 'force-dynamic';

export default async function Page({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  const listing=listings.find(item=>item.id===id);
  if(listing) return <ListingDetail key={listing.id} listing={listing}/>;
  const db=getDatabase();if(!db)notFound();
  const item=await db.listing.findFirst({where:{AND:[{id},publicListingWhere]},select:{id:true,type:true,title:true,description:true,category:true,locationId:true,condition:true,imageUrls:true,exchangeWanted:true,acceptsOther:true,fulfillmentTypes:true,requestedPeriod:true,rentalPrice:true,rentalPeriod:true,refundableDeposit:true,productValue:true,returnTerms:true,availability:true,createdAt:true,owner:{select:{id:true,name:true,settings:{select:{displayName:true,profilePublic:true,blockedIds:true}}}}}});
  if(!item)notFound();const session=await getSession();
  const owned=session?.user?await db.listing.findMany({where:{ownerId:session.user.id,status:'ACTIVE',type:{in:['BARTER','RENTAL']}},select:{id:true,title:true,type:true},orderBy:{createdAt:'desc'}}):[];
  return <RealDetail key={item.id} listing={{...item,owner:{name:item.owner.settings?.displayName||item.owner.name},createdAt:item.createdAt.toISOString()}} ownerProfile={item.owner.settings?.profilePublic&&!item.owner.settings.blockedIds.includes(session?.user.id??"")?"/people/"+item.owner.id:undefined} signedIn={Boolean(session?.user)} verified={Boolean(session?.user.emailVerified)} email={session?.user.email??''} mailAvailable={mailConfigured()} isOwner={Boolean(session?.user&&await db.listing.findFirst({where:{id,ownerId:session.user.id},select:{id:true}}))} ownListings={owned}/>;
}
