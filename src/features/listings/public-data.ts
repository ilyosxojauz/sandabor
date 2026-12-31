import 'server-only';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { getDatabase } from '@/lib/database';
import { categoryIndex, subcategoryTerm } from '@/features/discovery/categories';
import { categories } from '@/features/discovery/data';
import { getLocation, locationDistricts, locationRegions } from '@/features/location/locations';
import type { Prisma } from '@/generated/prisma/client';

const PAGE_SIZE=12;
const idSchema=z.string().regex(/^[A-Za-z0-9_-]{1,100}$/);
const cursorSchema=z.object({v:z.literal(1),sort:z.enum(['new','az','rate','relevance']),fingerprint:z.string().length(64),snapshot:z.string().datetime(),id:idSchema,createdAt:z.string().datetime(),title:z.string().max(120),rate:z.number().int().nullable()});
type Cursor=z.infer<typeof cursorSchema>;
const select={id:true,type:true,title:true,description:true,category:true,locationId:true,condition:true,imageUrls:true,exchangeWanted:true,acceptsOther:true,fulfillmentTypes:true,requestedPeriod:true,rentalPrice:true,rentalPeriod:true,refundableDeposit:true,productValue:true,returnTerms:true,availability:true,createdAt:true,owner:{select:{name:true}}} satisfies Prisma.ListingSelect;
type Listing=Prisma.ListingGetPayload<{select:typeof select}>;
export type PublicListing=Omit<Listing,'createdAt'>&{createdAt:string};

// Visibility is checked independently of URL parameters and pagination cursors.
export const publicListingWhere:Prisma.ListingWhereInput={status:'ACTIVE',owner:{emailVerified:true,suspended:false},offers:{none:{status:'ACCEPTED',OR:[{agreement:null},{agreement:{status:{notIn:['COMPLETED','CANCELLED']}}}]}},offeredIn:{none:{status:'ACCEPTED',OR:[{agreement:null},{agreement:{status:{notIn:['COMPLETED','CANCELLED']}}}]}}};
const escapeLike=(value:string)=>value.replace(/[\\%_]/g,'\\$&');
const encode=(value:Cursor)=>Buffer.from(JSON.stringify(value)).toString('base64url');
function decode(value:string):Cursor|null {try{if(value.length>1800||!/^[A-Za-z0-9_-]+$/.test(value))return null;const result=cursorSchema.safeParse(JSON.parse(Buffer.from(value,'base64url').toString('utf8')));return result.success?result.data:null}catch{return null}}
function paramsOf(params:URLSearchParams){
 const query=(params.get('q')??'').trim();
 const index=categoryIndex(params.get("category"));
 const category=index!==null&&index<categories.length?categories[index]:null;
 const tab=params.get('tab')??'Barchasi';
 const type=({Barter:'BARTER',Kerak:'REQUEST',Ijara:'RENTAL'} as Record<string,'BARTER'|'REQUEST'|'RENTAL'>)[tab]??null;
 const placeId=params.get('place')??'';const place=placeId&&placeId!=='all'?getLocation(placeId):undefined;
 const condition=({'Yangi':'NEW','Yaxshi holatda':'GOOD','Ishlatilgan':'USED'} as Record<string,string>)[params.get('condition')??'']??null;
 const district=(params.get('district')??'').trim();
 const exchange=(params.get('exchange')??'').trim();
 const price=params.get('maxRate')??'';const maxRate=/^\d{1,10}$/.test(price)&&Number(price)<=1_000_000_000?Number(price):null;
 const available=params.get('available')==='1';
 const period=z.enum(['HOURLY','DAILY','WEEKLY','MONTHLY']).safeParse(params.get('period'));
 const sort=z.enum(['new','az','rate','relevance']).catch('new').parse(params.get('sort')??'new');
 const saved=params.get('saved')==='1';const ids=saved?Array.from(new Set((params.get('ids')??'').split(',').filter(x=>idSchema.safeParse(x).success))).sort():[];
 return {query,category,subcategory:subcategoryTerm(index,params.get("subcategory")),type,placeId:place?.id??'',condition,district,exchange,maxRate,available,period:period.success?period.data:null,sort,saved,ids};
}
function cursorWhere(cursor:Cursor,direction:'after'|'before'):Prisma.ListingWhereInput {
 const forward=direction==='after';
 if(cursor.sort==='az')return {OR:[{title:forward?{gt:cursor.title}:{lt:cursor.title}},{title:cursor.title,id:forward?{gt:cursor.id}:{lt:cursor.id}}]};
 if(cursor.sort==='rate'){
  if(cursor.rate===null)return forward?{rentalPrice:null,id:{gt:cursor.id}}:{OR:[{rentalPrice:{not:null}},{rentalPrice:null,id:{lt:cursor.id}}]};
  return forward?{OR:[{rentalPrice:{gt:cursor.rate}},{rentalPrice:cursor.rate,id:{gt:cursor.id}},{rentalPrice:null}]}:{OR:[{rentalPrice:{lt:cursor.rate}},{rentalPrice:cursor.rate,id:{lt:cursor.id}}]};
 }
 const createdAt=new Date(cursor.createdAt);
 return {OR:[{createdAt:forward?{lt:createdAt}:{gt:createdAt}},{createdAt,id:forward?{lt:cursor.id}:{gt:cursor.id}}]};
}
function orderFor(sort:Cursor['sort'],back:boolean):Prisma.ListingOrderByWithRelationInput[]{
 if(sort==='az')return [{title:back?'desc':'asc'},{id:back?'desc':'asc'}];
 if(sort==='rate')return [{rentalPrice:{sort:back?'desc':'asc',nulls:back?'first':'last'}},{id:back?'desc':'asc'}];
 return [{createdAt:back?'asc':'desc'},{id:back?'asc':'desc'}];
}
export async function publicListings(params:URLSearchParams){
 const db=getDatabase();if(!db)return {items:[] as PublicListing[],unavailable:true,invalidCursor:false,next:null as string|null,previous:null as string|null};
 const input=paramsOf(params);
 const fingerprint=createHash('sha256').update(JSON.stringify(input)).digest('hex');
 const after=params.get('after')||null;const before=params.get('before')||null;const token=after??before;
 const cursor=token?decode(token):null;
 if((after&&before)||(token&&(!cursor||cursor.fingerprint!==fingerprint||cursor.sort!==input.sort)))return {items:[] as PublicListing[],unavailable:false,invalidCursor:true,next:null,previous:null};
 try{
  const snapshot=cursor?.snapshot??(await db.$queryRaw<{now:Date}[]>`SELECT CURRENT_TIMESTAMP AS now`)[0].now.toISOString();
  const conditions:Prisma.ListingWhereInput[]=[publicListingWhere,{createdAt:{lte:new Date(snapshot)}}];
  if(input.type)conditions.push({type:input.type});
  if(input.category)conditions.push({category:input.category});
  if(input.subcategory){const term=escapeLike(input.subcategory);conditions.push({OR:[{title:{contains:term,mode:"insensitive"}},{description:{contains:term,mode:"insensitive"}}]});}
  if(input.condition)conditions.push({condition:input.condition});
  if(input.placeId){const place=getLocation(input.placeId)!;conditions.push({locationId:{in:place.district?[place.id]:[place.region.id,...locationDistricts.filter(d=>d.regionId===place.region.id).map(d=>d.id)]}})}
  if(input.district){const needle=input.district.toLocaleLowerCase('uz');const ids=[...locationRegions.map(r=>r.id),...locationDistricts.map(d=>d.id)].filter(id=>getLocation(id)?.label.toLocaleLowerCase('uz').includes(needle));conditions.push({locationId:{in:ids}})}
  if(input.query){const q=escapeLike(input.query);conditions.push({OR:[{title:{contains:q,mode:'insensitive'}},{description:{contains:q,mode:'insensitive'}},{category:{contains:q,mode:'insensitive'}}]})}
  if(input.exchange){const term=escapeLike(input.exchange);const normalized=input.exchange.toLocaleLowerCase('uz');const kinds:('BARTER'|'RENTAL')[]=[];if('barter'.includes(normalized))kinds.push('BARTER');if('rental'.includes(normalized)||'ijara'.includes(normalized))kinds.push('RENTAL');conditions.push({OR:[{exchangeWanted:{contains:term,mode:'insensitive'}},...(kinds.length?[{fulfillmentTypes:{hasSome:kinds}}]:[])]})}
  if(input.maxRate!==null)conditions.push({rentalPrice:{lte:input.maxRate}});
  if(input.available)conditions.push({type:'RENTAL'});
  if(input.period)conditions.push({rentalPeriod:input.period});
  if(input.saved)conditions.push({id:{in:input.ids}});
  const direction=before?'before':'after';if(cursor)conditions.push(cursorWhere(cursor,direction));
  const rows=await db.listing.findMany({where:{AND:conditions},select,orderBy:orderFor(input.sort,Boolean(before)),take:PAGE_SIZE+1});
  const extra=rows.length>PAGE_SIZE;const page=rows.slice(0,PAGE_SIZE);if(before)page.reverse();
  const make=(item:Listing)=>encode({v:1,sort:input.sort,fingerprint,snapshot,id:item.id,createdAt:item.createdAt.toISOString(),title:item.title,rate:item.rentalPrice});
  return {items:page.map(item=>({...item,createdAt:item.createdAt.toISOString()})),unavailable:false,invalidCursor:false,previous:page.length&&(before?extra:Boolean(after))?make(page[0]):null,next:page.length&&(before?Boolean(before):extra)?make(page[page.length-1]):null};
 }catch{return {items:[] as PublicListing[],unavailable:true,invalidCursor:false,next:null,previous:null}}
}
