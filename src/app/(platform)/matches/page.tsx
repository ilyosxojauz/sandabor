import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { publicListingWhere } from '@/features/listings/public-data';
import { getLocation } from '@/features/location/locations';
import type { Prisma } from '@/generated/prisma/client';

const words=(value:string|null)=>Array.from(new Set((value??'').toLowerCase().match(/[\p{L}\p{N}]{3,}/gu)??[])).filter(w=>!['uchun','kerak','bilan','yangi'].includes(w));
export default async function MatchesPage({searchParams}:{searchParams:Promise<{page?:string}>}){
 const session=await getSession();if(!session?.user)redirect('/login?returnTo=%2Fmatches');
 const db=getDatabase();if(!db)return <p>Mosliklarni yuklab bo‘lmadi.</p>;
 const id=session.user.id;
 const own=await db.listing.findMany({where:{ownerId:id,AND:[publicListingWhere]},select:{title:true,type:true,category:true,exchangeWanted:true,locationId:true,fulfillmentTypes:true},orderBy:{createdAt:'desc'},take:50});
 const settings=await db.userSettings.findUnique({where:{userId:id},select:{blockedIds:true}});
 const clauses:Prisma.ListingWhereInput[]=own.map(item=>{
  const types=item.type==='REQUEST'?item.fulfillmentTypes:item.type==='RENTAL'?['REQUEST' as const]:['BARTER','REQUEST'] as const;
  const matchWords=words(item.type==='BARTER'?item.exchangeWanted:item.title).slice(0,6);
  return {type:{in:[...types]},...(item.type!=='REQUEST'?{OR:[{type:{not:'REQUEST'}},{fulfillmentTypes:{has:item.type}}]}:{}),AND:[{OR:[{category:item.category},...matchWords.map(word=>({title:{contains:word,mode:'insensitive' as const}}))]}]};
 });
 const page=Math.max(1,Math.min(1000,Number.parseInt((await searchParams).page??'1',10)||1));
 const rows=clauses.length?await db.listing.findMany({where:{AND:[publicListingWhere,{ownerId:{notIn:[id,...(settings?.blockedIds??[])]},owner:{OR:[{settings:null},{settings:{is:{NOT:{blockedIds:{has:id}}}}}]},OR:clauses}]},select:{id:true,title:true,type:true,category:true,locationId:true,exchangeWanted:true,fulfillmentTypes:true},orderBy:[{createdAt:'desc'},{id:'desc'}],take:21,skip:(page-1)*20}):[];
 return <div className="activity-page"><h1 className="page-title">Mos kelganlar</h1><p>Faol e’lonlaringiz turiga, buyumiga yoki kategoriyasiga mos e’lonlar.</p>
 {!own.length?<div className="activity-card"><p>Mos e’lonlarni topish uchun tasdiqlangan faol e’lon kerak.</p><Link className="text-action" href="/my-listings">Mening e’lonlarim</Link></div>:!rows.length&&<p>Bu sahifada mos e’lon topilmadi.</p>}
 {rows.slice(0,20).map(row=>{
  const ownMatch=own.find(item=>{
   const compatible=item.type==='REQUEST'?row.type!=='REQUEST'&&item.fulfillmentTypes.includes(row.type):row.type==='REQUEST'?row.fulfillmentTypes.includes(item.type):row.type==='BARTER'&&item.type==='BARTER';
   return compatible&&(item.category===row.category||words(item.type==='BARTER'?item.exchangeWanted:item.title).slice(0,6).some(word=>row.title.toLowerCase().includes(word)));
  });
  const reciprocal=ownMatch?.type==='BARTER'&&row.type==='BARTER'&&words(ownMatch.exchangeWanted).some(w=>row.title.toLowerCase().includes(w))&&words(row.exchangeWanted).some(w=>ownMatch.title.toLowerCase().includes(w));
  const area=getLocation(row.locationId);
  return <article className="activity-card" key={row.id}><h2><Link href={'/listing/'+row.id}>{row.title}</Link></h2><p>{reciprocal?'Ikki tomon izlayotgan buyum nomlari mos keladi':ownMatch?.category===row.category?'Mos taklif turi va umumiy kategoriya':'Mos taklif turi va buyum nomi'}{ownMatch&&getLocation(ownMatch.locationId)?.region.id===area?.region.id&&area?' · Bir hududda':''}</p><p>{area?.label} · {row.category}</p><Link className="text-action" href={'/listing/'+row.id}>E’lonni ko‘rish</Link></article>;
 })}
 <nav className="catalog-pagination" aria-label="Sahifalar">{page>1&&<Link href={'/matches?page='+(page-1)}>Oldingi</Link>}{rows.length>20&&<Link href={'/matches?page='+(page+1)}>Keyingi</Link>}</nav></div>;
}
