"use client";
import Link from 'next/link';
import { useState } from 'react';
import { PointMap } from '@/features/location/PointMap';
import { locationRegions, regionCentroids } from '@/features/location/locations';
import type { DemoListing } from './data';

export function NearbyMap({listings}:{listings:DemoListing[]}) {
 const [selected,setSelected]=useState('');
 const groups=locationRegions.flatMap(region=>{const items=listings.filter(item=>item.region===region.legacy&&region.legacy);const center=regionCentroids[region.id];return items.length&&center?[{region,items,center}]:[]});
 const active=groups.find(group=>group.region.id===selected);
 return <div className="near-map"><p>Belgilar demo e’lonlarning aniq joyi emas, viloyat markazini ifodalaydi.</p><PointMap point={null} onChange={()=>{}} markers={groups.map(group=>({...group.center,id:group.region.id,label:`${group.region.name}: demo e’lonlar`}))} onMarker={setSelected}/>{!groups.length&&<p>Bu tanlov uchun xaritada ko‘rsatiladigan hududli demo e’lonlar yo‘q.</p>}{active&&<div className="map-preview"><strong>{active.region.name} · demo e’lonlar</strong>{active.items.map(item=><Link key={item.id} href={`/listing/${item.id}`}>{item.title} <span>{item.type}</span></Link>)}</div>}</div>;
}
