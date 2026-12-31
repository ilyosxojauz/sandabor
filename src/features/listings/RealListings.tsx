"use client";
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Heart, MapPin } from 'lucide-react';
import { formatAmount } from '@/lib/format';
import { useDiscovery } from '@/features/discovery/store';
import { getLocation } from '@/features/location/locations';
import type { PublicListing } from './public-data';

type Page={items:PublicListing[];next:string|null;previous:string|null;invalidCursor:boolean;unavailable:boolean};
const initial:Page={items:[],next:null,previous:null,invalidCursor:false,unavailable:false};
export function RealListings({tab,category,subcategory,placeId,condition,district,exchange,maxRate,rentalOnly,period,query,sort,view,favoritesOnly}:{tab:string;category:number|null;subcategory:string;placeId:string;condition:string;district:string;exchange:string;maxRate:string;rentalOnly:boolean;period:string;query:string;sort:string;view:string;favoritesOnly:boolean}){
 const favorites=useDiscovery(s=>s.favorites);const toggle=useDiscovery(s=>s.toggleFavorite);
 const [page,setPage]=useState<Page>(initial);const [loading,setLoading]=useState(true);const [revision,setRevision]=useState(0);const [hasCursor,setHasCursor]=useState(false);
 const lastScope=useRef<string|null>(null);const historyNavigation=useRef(false);
 const scope=JSON.stringify({tab,category,subcategory,placeId,condition,district,exchange,maxRate,rentalOnly,period,query,sort,favorites:favoritesOnly?[...favorites].sort():null});
 useEffect(()=>{const onPop=()=>{historyNavigation.current=true;setRevision(n=>n+1)};window.addEventListener('popstate',onPop);return()=>window.removeEventListener('popstate',onPop)},[]);
 useEffect(()=>{
  const current=new URL(window.location.href);
  if(lastScope.current!==null&&lastScope.current!==scope&&!historyNavigation.current){current.searchParams.delete('after');current.searchParams.delete('before');window.history.replaceState(null,'',current)}
  lastScope.current=scope;historyNavigation.current=false;
  const input=JSON.parse(scope) as {tab:string;category:number|null;subcategory:string;placeId:string;condition:string;district:string;exchange:string;maxRate:string;rentalOnly:boolean;period:string;query:string;sort:string;favorites:string[]|null};
  const params=new URLSearchParams({tab:input.tab,place:input.placeId||'all',sort:input.sort});
  if(input.category!==null)params.set('category',String(input.category));
  for(const [key,value] of Object.entries({subcategory:input.subcategory,condition:input.condition,district:input.district,exchange:input.exchange,maxRate:input.maxRate,period:input.period,q:input.query}))if(value)params.set(key,value);
  if(input.rentalOnly)params.set('available','1');
  if(input.favorites!==null){params.set('saved','1');params.set('ids',input.favorites.join(','))}
  for(const key of ['after','before']){const value=current.searchParams.get(key);if(value)params.set(key,value)}
  const controller=new AbortController();const timer=setTimeout(async()=>{
   setLoading(true);setHasCursor(Boolean(params.get('after')||params.get('before')));
   try{const response=await fetch(input.favorites!==null?'/api/listings':'/api/listings?'+params.toString(),{signal:controller.signal,cache:'no-store',...(input.favorites!==null?{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:params.toString()}:{})});const result=await response.json() as Page&{error?:string};if(!controller.signal.aborted)setPage(response.ok||result.invalidCursor?result:{...initial,unavailable:true})}
   catch{if(!controller.signal.aborted)setPage({...initial,unavailable:true})}
   finally{if(!controller.signal.aborted)setLoading(false)}
  },180);
  return()=>{clearTimeout(timer);controller.abort()};
 },[scope,revision]);
 function navigate(direction:'after'|'before'|'first',token?:string){
  const url=new URL(window.location.href);url.searchParams.delete('after');url.searchParams.delete('before');if(direction!=='first'&&token)url.searchParams.set(direction,token);
  window.history.pushState(null,'',url);setRevision(n=>n+1);
 }
 return <section className="real-listings" aria-busy={loading}><div className="section-heading"><h2>Haqiqiy e’lonlar</h2></div>{loading?<p role="status">E’lonlar yuklanmoqda…</p>:page.invalidCursor?<div><p>Sahifa havolasi joriy filtrlarga mos emas yoki eskirgan.</p><button className="text-action" onClick={()=>navigate('first')}>Birinchi sahifaga qaytish</button></div>:page.unavailable?<p role="alert">Haqiqiy e’lonlarni hozir yuklab bo‘lmadi. Keyinroq qayta urinib ko‘ring.</p>:page.items.length===0?<div><p>Tanlangan shartlarga mos tasdiqlangan e’lonlar hozircha yo‘q.</p>{(page.previous||hasCursor)&&<button className="text-action" onClick={()=>navigate('first')}>Birinchi sahifaga qaytish</button>}</div>:<><div className={`product-grid ${view==='list'?'product-list':''}`}>{page.items.map(p=><article className="market-card" key={p.id}><div className="card-image"><Link className="image-open" href={'/listing/'+p.id}>{p.imageUrls[0]?<img src={p.imageUrls[0]} alt={p.title}/>:<span className="real-image-empty">Rasm yo‘q</span>}</Link><button className={`favorite-button ${favorites.includes(p.id)?'is-saved':''}`} aria-label={favorites.includes(p.id)?'Saqlanganlardan olib tashlash':'Saqlash'} aria-pressed={favorites.includes(p.id)} onClick={()=>toggle(p.id)}><Heart size={18} fill={favorites.includes(p.id)?'currentColor':'none'}/></button><span className="listing-badge">{p.type==='BARTER'?'Barter':p.type==='REQUEST'?'Kerak':'Ijara'}</span></div><div className="card-copy"><span className="condition">{p.condition==='NEW'?'Yangi':p.condition==='GOOD'?'Yaxshi holatda':'Ishlatilgan'}</span><Link className="card-title" href={'/listing/'+p.id}>{p.title}</Link>{p.type==='RENTAL'&&p.rentalPrice!==null&&<strong className="rental-rate">{formatAmount(p.rentalPrice)} so‘m <small>/ {({HOURLY:'soat',DAILY:'kun',WEEKLY:'hafta',MONTHLY:'oy'} as Record<string,string>)[p.rentalPeriod??'']}</small></strong>}<p className="card-detail">{p.type==='BARTER'?p.exchangeWanted:p.type==='RENTAL'?p.availability:p.description}</p><div className="card-meta"><MapPin size={13}/><span>{getLocation(p.locationId)?.label??'Hudud ko‘rsatilmagan'}</span></div></div></article>)}</div><nav className="catalog-pagination" aria-label="Haqiqiy e’lonlar sahifalari"><button className="ui-button ui-button--secondary" disabled={!page.previous} onClick={()=>navigate('before',page.previous??undefined)}>Oldingi</button><button className="ui-button ui-button--secondary" disabled={!page.next} onClick={()=>navigate('after',page.next??undefined)}>Keyingi</button></nav></>}</section>;
}
