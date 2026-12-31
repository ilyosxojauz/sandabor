"use client";
import Link from 'next/link';
import { Modal } from '@/components/ui/Modal';
import { VerifyNotice } from '@/features/auth/VerifyNotice';
import type { PublicListing } from '@/features/listings/public-data';
import { OfferForm } from './OfferForm';

export function OfferDialog({open,onClose,listing,action,signedIn,verified,isOwner,email,mailAvailable,ownListings}:{open:boolean;onClose:()=>void;listing:PublicListing;action:string;signedIn:boolean;verified:boolean;isOwner:boolean;email:string;mailAvailable:boolean;ownListings:{id:string;title:string;type:string}[]}){
 const returnTo='/listing/'+listing.id+'?action=offer';
 return <Modal open={open} onClose={onClose} title={action} variant="listing">{!signedIn?<><p>Davom etish uchun hisobingizga kiring yoki ro‘yxatdan o‘ting.</p><Link className="ui-button ui-button--primary" href={'/login?returnTo='+encodeURIComponent(returnTo)}>Kirish yoki ro‘yxatdan o‘tish</Link></>:isOwner?<p>Bu sizning e’loningiz. Kelgan takliflarni “Takliflar” sahifasida ko‘ring.</p>:!verified?<VerifyNotice email={email} returnTo={returnTo} mailAvailable={mailAvailable}/>:<OfferForm listing={listing} ownListings={ownListings}/>}</Modal>;
}
