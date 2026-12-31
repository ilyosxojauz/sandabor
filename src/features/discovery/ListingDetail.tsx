"use client";
import { formatAmount } from '@/lib/format';


import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowLeftRight, CalendarDays, ChevronLeft, ChevronRight, Heart, MapPin, SearchCheck, UserRound } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { categories, listings, type DemoListing } from './data';
import { ProductVisual } from './ProductVisual';
import { useDiscovery } from './store';

const extraImages: Record<string,string> = { 'demo-2':'/assets/barter.jpg', 'demo-9':'/assets/rental.jpg', 'demo-15':'/assets/rental.jpg' };
const periodNames = { HOURLY:'Soatlik', DAILY:'Kunlik', WEEKLY:'Haftalik', MONTHLY:'Oylik' } as const;

export function ListingDetail({listing:p}:{listing:DemoListing}) {
 const [open,setOpen]=useState(false);
 const [message,setMessage]=useState('');
 const [submitted,setSubmitted]=useState(false);
 const [imageIndex,setImageIndex]=useState(0);
 const favorites=useDiscovery(s=>s.favorites);
 const hydrate=useDiscovery(s=>s.hydrate);
 const toggle=useDiscovery(s=>s.toggleFavorite);
 const markViewed=useDiscovery(s=>s.view);
 useEffect(()=>{hydrate();markViewed(p.id)},[hydrate,markViewed,p.id]);

 const extraImage=extraImages[p.id];
 const activeImage=extraImage ? imageIndex : 0;
 const related=listings.filter(item=>item.id!==p.id&&(item.category===p.category||item.type===p.type)).slice(0,4);
 const action=p.type==='Barter'?'Taklif yuborish':p.type==='Ijara'?'Ijara so‘rash':'Yordam taklif qilish';
 const TypeIcon=p.type==='Barter'?ArrowLeftRight:p.type==='Ijara'?CalendarDays:SearchCheck;
 const backHref=p.type==='Barter'?'/barter':p.type==='Ijara'?'/ijara':'/kerak';
 const periods=p.rentalPeriods?.map(period=>periodNames[period]).join(', ');
 const favorite=favorites.includes(p.id);
 function openOffer(){setSubmitted(false);setOpen(true)}

 return (
  <div className="detail-page">
   <nav className="detail-breadcrumb" aria-label="Sahifa yo‘li"><Link href={backHref}><ArrowLeft size={17}/> {p.type} e’lonlari</Link><span aria-hidden="true">/</span><Link href={`/categories?category=${p.category}`}>{categories[p.category]}</Link></nav>
   <div className="detail-heading-mobile"><span className="detail-type"><TypeIcon size={16}/>{p.type}</span><h1>{p.title}</h1></div>
   <div className="detail-layout">
    <div className="detail-gallery-column">
     <div className="detail-image">
      {activeImage===0 ? <ProductVisual index={p.category} label={`${p.title} uchun namunaviy tasvir`}/> : <Image src={extraImage} alt={`${p.title} uchun namunaviy kompozitsiya`} width={1200} height={800} className="gallery-extra" priority/>}
      <span className="detail-image-count">{activeImage+1} / {extraImage?2:1}</span>
      {extraImage&&<div className="detail-gallery-arrows"><button type="button" onClick={()=>setImageIndex(activeImage===0?1:0)} aria-label="Oldingi tasvir"><ChevronLeft size={21}/></button><button type="button" onClick={()=>setImageIndex(activeImage===0?1:0)} aria-label="Keyingi tasvir"><ChevronRight size={21}/></button></div>}
     </div>
     <div className="detail-gallery-footer"><span>Namunaviy tasvirlar</span>{extraImage&&<div className="detail-thumbnails" aria-label="Tasvirni tanlash"><button type="button" className={activeImage===0?'active':''} aria-label="Birinchi tasvirni ko‘rsatish" aria-pressed={activeImage===0} onClick={()=>setImageIndex(0)}><ProductVisual index={p.category} label="Mahsulot namunasi"/></button><button type="button" className={activeImage===1?'active':''} aria-label="Ikkinchi tasvirni ko‘rsatish" aria-pressed={activeImage===1} onClick={()=>setImageIndex(1)}><Image src={extraImage} alt="" width={120} height={80}/></button></div>}</div>
    </div>
    <aside className="detail-aside">
     <div className="detail-summary-top"><span className="detail-type"><TypeIcon size={16}/>{p.type}</span><span className="detail-demo-label">Namoyish e’loni</span></div>
     <div className="detail-title-row"><h1>{p.title}</h1><button className="detail-favorite" onClick={()=>toggle(p.id)} aria-pressed={favorite} aria-label={favorite?'Saqlanganlardan olib tashlash':'Saqlash'}><Heart size={21} fill={favorite?'currentColor':'none'}/></button></div>
     <div className="detail-summary-meta"><span>{p.condition}</span><span><MapPin size={16}/>{p.region} (demo)</span></div>
     {p.rate!==undefined&&p.type==='Ijara'&&<div className="detail-price"><strong>{formatAmount(p.rate)} so‘m</strong><span> / kun</span></div>}
     <div className="detail-intent"><span>{p.type==='Barter'?'Almashtirish taklifi':p.type==='Kerak'?'Kerakli buyum va takliflar':'Mavjudligi'}</span><strong>{p.detail}</strong></div>
     {p.type==='Ijara'&&periods&&<p className="detail-periods">Mavjud muddatlar: <strong>{periods}</strong></p>}
     <div className="detail-owner"><span className="detail-owner-icon"><UserRound size={22}/></span><div><strong>Namoyish foydalanuvchisi</strong><small>Demo profil</small></div></div>
     <button className="ui-button ui-button--primary detail-action" onClick={openOffer}>{action}<ArrowRight size={18}/></button>
     <p className="detail-action-note">Namoyish rejimi: haqiqiy xabar yuborilmaydi.</p>
    </aside>
   </div>
   <div className="detail-content">
    <section className="detail-section detail-description"><div><span className="detail-section-kicker">E’LON HAQIDA</span><h2>Tavsif</h2></div><div><p>{p.title}. {p.condition}. {p.detail}.</p><p className="detail-disclaimer">Bu namunaviy e’lon. Tasvirlar buyum turini ifodalaydi; ular aynan shu buyumning suratlari emas.</p></div></section>
    <section className="detail-section detail-information"><div><span className="detail-section-kicker">BATAFSIL</span><h2>Ma’lumotlar</h2></div><dl><div><dt>Kategoriya</dt><dd><Link href={`/categories?category=${p.category}`}>{categories[p.category]} <ArrowRight size={14}/></Link></dd></div><div><dt>{p.type==='Kerak'?'Afzal holat':'Holati'}</dt><dd>{p.condition}</dd></div><div><dt>E’lon turi</dt><dd>{p.type}</dd></div>{p.type==='Kerak'&&<div><dt>Taklif shartlari</dt><dd>{p.detail}</dd></div>}{p.type==='Barter'&&<div><dt>Almashtirish</dt><dd>{p.detail}</dd></div>}{p.type==='Ijara'&&periods&&<div><dt>Mavjud muddatlar</dt><dd>{periods}</dd></div>}<div><dt>Joylangan</dt><dd>Namoyish ma’lumoti</dd></div></dl></section>
    <section className="detail-section detail-location"><div><span className="detail-section-kicker">HUDUD</span><h2>Joylashuv</h2></div><div className="detail-location-content"><span className="detail-location-icon"><MapPin size={21}/></span><div><strong>{p.region} (demo)</strong><p>Umumiy hudud ko‘rsatilgan. Aniq manzil mavjud emas.</p></div></div></section>
   </div>
   {related.length>0&&<section className="detail-related"><div className="detail-related-heading"><div><span className="detail-section-kicker">KASHF ETING</span><h2>O‘xshash e’lonlar</h2></div><Link href={backHref}>Barchasini ko‘rish <ArrowRight size={16}/></Link></div><div className="related-grid">{related.map(item=><Link href={`/listing/${item.id}`} key={item.id}><ProductVisual index={item.category} label={`${item.title} uchun namunaviy tasvir`}/><div className="related-copy"><span>{item.type}</span><strong>{item.title}</strong><small><MapPin size={13}/>{item.region} (demo)</small></div></Link>)}</div></section>}
   <Modal open={open} onClose={()=>setOpen(false)} title={action} description="Namoyish rejimi" variant="listing">{submitted?<div className="location-empty"><h3>Taklif namunasi</h3><p>Bu namoyish rejimi. Ma’lumot saqlanmaydi va hech kimga yuborilmaydi.</p><button className="ui-button ui-button--primary" onClick={()=>setOpen(false)}>Tushunarli</button></div>:<form className="offer-form" onSubmit={e=>{e.preventDefault();setSubmitted(true)}}><p>“{p.title}” namunaviy e’lon. Ushbu oyna faqat taklif qanday ko‘rinishini sinab ko‘rsatadi; hech qanday taklif yuborilmaydi. Haqiqiy taklif uchun hisob va xabarlar tizimi kerak.</p><label htmlFor="offer-message">Namunaviy matn</label><textarea id="offer-message" required minLength={5} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Taklifingiz haqida yozing"/><button className="ui-button ui-button--secondary" type="submit">Namunani ko‘rish</button></form>}</Modal>
  </div>
 );
}
