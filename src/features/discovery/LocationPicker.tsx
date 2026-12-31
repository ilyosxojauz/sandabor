"use client";
import { useState } from 'react';
import { ChevronLeft,ChevronRight,Crosshair,MapPinned,Search } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useDiscovery } from './store';
import { getLocation, locationDistricts, locationRegions } from '@/features/location/locations';
import { PointMap, type Point } from '@/features/location/PointMap';

const normalize=(value:string)=>value.toLocaleLowerCase().replace(/[‘’'ʻʼ`]/g,"'").trim();

export function LocationPicker(){
 const open=useDiscovery(s=>s.locationOpen);const setOpen=useDiscovery(s=>s.setLocationOpen);const setPlace=useDiscovery(s=>s.setPlace);const placeId=useDiscovery(s=>s.placeId);
 const [query,setQuery]=useState('');const [regionId,setRegionId]=useState('');const [notice,setNotice]=useState('');const [mapOpen,setMapOpen]=useState(false);const [locating,setLocating]=useState(false);
 const [point,setPoint]=useState<Point|null>(null);const [candidate,setCandidate]=useState('');
 const selected=getLocation(placeId);
 const find=normalize(query);
 const matchingRegions=locationRegions.filter(r=>!find||normalize(r.name).includes(find));
 const matchingDistricts=locationDistricts.filter(d=>(!regionId||d.regionId===regionId)&&(!find||normalize(`${d.name} ${locationRegions.find(r=>r.id===d.regionId)?.name??''}`).includes(find)));
 function choose(id:string){setPlace(id);setOpen(false);setQuery('');setNotice('');}
 async function resolve(point:Point,apply:boolean){
  setLocating(true);setCandidate('');setNotice('Hudud aniqlanmoqda…');
  try{const response=await fetch('/api/location/reverse',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(point)});const data=await response.json();if(!response.ok||!getLocation(data.id))throw new Error(data.error);if(apply){setPlace(data.id);setNotice(`Aniqlandi: ${getLocation(data.id)?.label}. Istasangiz, boshqa hududni tanlang.`)}else{setCandidate(data.id);setNotice('Hududni tekshirib, tasdiqlang.')} }
  catch(error){setNotice(error instanceof Error&&error.message==='unresolved'?'Hudud aniqlanmadi. Quyidagi ro‘yxatdan tanlang.':'Hududni aniqlash xizmati ishlamayapti. Quyidagi ro‘yxatdan tanlang.')}finally{setLocating(false)}
 }
 function current(){
  if(!navigator.geolocation){setNotice('Brauzeringiz joylashuvni qo‘llamaydi. Hududni ro‘yxatdan tanlang.');return}
  setLocating(true);setNotice('Joylashuv aniqlanmoqda…');
  navigator.geolocation.getCurrentPosition(position=>{void resolve({lat:position.coords.latitude,lon:position.coords.longitude},true)},(error)=>{setLocating(false);setNotice(error.code===1?'Joylashuvga ruxsat berilmadi. Hududni qo‘lda tanlashingiz mumkin.':error.code===3?'Joylashuvni aniqlash vaqti tugadi. Hududni qo‘lda tanlang.':'Joylashuv aniqlanmadi. Hududni qo‘lda tanlang.');},{timeout:10000,maximumAge:0});
 }
 return <Modal open={open} onClose={()=>setOpen(false)} title="Joylashuvni tanlang" description="Viloyat, shahar yoki tumanni qidiring.">
  <div className="location-options"><button type="button" disabled={locating} onClick={current}><Crosshair size={18}/>Joriy joylashuvim</button><button type="button" onClick={()=>setMapOpen(v=>!v)}><MapPinned size={18}/>{mapOpen?'Xaritani yopish':'Xaritani ochish'}</button></div>
  <p className="location-notice">Joriy joylashuv tanlanganda koordinata hududni aniqlash uchun sozlangan xizmatga yuboriladi. Faqat hudud nomi saqlanadi.</p>
  {notice&&<p role="status" className="location-notice">{notice}</p>}
  {mapOpen&&<div className="location-map"><PointMap point={point} onChange={value=>{if(!locating){setPoint(value);setCandidate('')}}}/><p>Hududni aniqlash uchun tanlangan koordinata sozlangan xarita xizmatiga yuboriladi; u saqlanmaydi va e’lon qilinmaydi.</p><button type="button" className="ui-button ui-button--secondary" disabled={!point||locating} onClick={()=>{if(point)void resolve(point,false)}}>Nuqtadagi hududni aniqlash</button>{candidate&&<div className="map-confirm"><strong>{getLocation(candidate)?.label}</strong><button type="button" className="ui-button ui-button--primary" onClick={()=>choose(candidate)}>Hududni tasdiqlash</button></div>}</div>}
  <label className="location-search"><Search size={18}/><input aria-label="Hududni qidirish" placeholder="Viloyat, shahar yoki tuman" value={query} onChange={e=>setQuery(e.target.value)}/></label>
  {selected&&<p className="location-current">Tanlangan: {selected.label}</p>}
  <button className="location-country" type="button" onClick={()=>choose('')}>Butun O‘zbekiston <ChevronRight size={17}/></button>
  {regionId&&!query&&<button className="location-back" type="button" onClick={()=>setRegionId('')}><ChevronLeft size={16}/>Barcha hududlar</button>}
  <div className="location-list">
   {!regionId&&matchingRegions.map(r=><div key={r.id} className="location-row"><button type="button" onClick={()=>choose(r.id)}>{r.name}</button><button type="button" aria-label={`${r.name}: shahar va tumanlar`} onClick={()=>{setRegionId(r.id);setQuery('')}}><ChevronRight size={18}/></button></div>)}
   {(regionId||find)&&matchingDistricts.map(d=>{const region=locationRegions.find(r=>r.id===d.regionId);return <button className="location-result" type="button" key={d.id} onClick={()=>choose(d.id)}><span>{d.name}{d.kind==='city'&&!d.name.endsWith('shahri')?' shahri':d.kind==='district'?' tumani':''}</span><small>{region?.name}</small></button>})}
   {matchingRegions.length===0&&matchingDistricts.length===0&&<p className="location-notice">Mos joy topilmadi. Nomini boshqacha yozib ko‘ring.</p>}
  </div>
  <p className="location-source">Manba: <a href="https://openadmindata.org/uz/" target="_blank" rel="noreferrer">Open Admin Data</a> (CC BY 4.0). Mahalla ma’lumotlari tasdiqlanmaganligi uchun kiritilmagan.</p>
 </Modal>;
}
