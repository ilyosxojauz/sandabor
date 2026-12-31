"use client";
import { create } from 'zustand';
import { getLocation, locationRegions } from '@/features/location/locations';
type DiscoveryState = { query:string; region:string; placeId:string; locationOpen:boolean; favorites:string[]; viewed:string[]; setQuery:(value:string)=>void; setRegion:(value:string)=>void; setPlace:(id:string)=>void; restorePlace:()=>void; setLocationOpen:(value:boolean)=>void; hydrate:()=>void; toggleFavorite:(id:string)=>void; view:(id:string)=>void };
export const useDiscovery=create<DiscoveryState>((set,get)=>({
 query:'',region:'',placeId:'',locationOpen:false,favorites:[],viewed:[],
 setQuery:query=>set({query}),
 setPlace:id=>{const place=getLocation(id);const placeId=place?id:'';set({placeId,region:place?.region.legacy??''});try{localStorage.setItem('sandabor-place',placeId)}catch{}},
 setRegion:region=>{const place=locationRegions.find(item=>item.legacy===region&&region);get().setPlace(place?.id??'')},
 restorePlace:()=>{try{get().setPlace(localStorage.getItem('sandabor-place')??'')}catch{}},
 setLocationOpen:locationOpen=>set({locationOpen}),
 hydrate:()=>{try{const raw=JSON.parse(localStorage.getItem('sandabor-favorites')??'[]');if(Array.isArray(raw))set({favorites:raw.filter((v):v is string=>typeof v==='string')})}catch{}},
 toggleFavorite:id=>{const favorites=get().favorites.includes(id)?get().favorites.filter(x=>x!==id):[...get().favorites,id];set({favorites});try{localStorage.setItem('sandabor-favorites',JSON.stringify(favorites))}catch{}},
 view:id=>set({viewed:[id,...get().viewed.filter(x=>x!==id)].slice(0,4)})
}));
