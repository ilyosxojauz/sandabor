"use client";
/* Native tile requests preserve the browser Referer and HTTP caching required by the tile provider. */
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

export type Point={lat:number;lon:number};
const tileSize=256;
function toPixel(point:Point,zoom:number){const size=tileSize*2**zoom;const sin=Math.sin(point.lat*Math.PI/180);return {x:(point.lon+180)/360*size,y:(.5-Math.log((1+sin)/(1-sin))/(4*Math.PI))*size}}
function toPoint(x:number,y:number,zoom:number):Point {const size=tileSize*2**zoom;return {lon:x/size*360-180,lat:Math.atan(Math.sinh(Math.PI*(1-2*y/size)))*180/Math.PI}}
const initial:Point={lat:41.3,lon:64.6};

export function PointMap({point,onChange,markers=[],onMarker}:{point:Point|null;onChange:(point:Point)=>void;markers?:Array<Point & {id:string;label:string}>;onMarker?:(id:string)=>void}){
 const [center,setCenter]=useState(initial);const [zoom,setZoom]=useState(5);
 const mapRef=useRef<HTMLDivElement>(null);const [size,setSize]=useState({width:0,height:0});
 useEffect(()=>{const el=mapRef.current;if(!el)return;const observer=new ResizeObserver(entries=>{const rect=entries[0].contentRect;setSize({width:rect.width,height:rect.height})});observer.observe(el);return()=>observer.disconnect()},[]);
 const centerPx=toPixel(center,zoom);const tiles=[];const baseX=Math.floor(centerPx.x/tileSize);const baseY=Math.floor(centerPx.y/tileSize);const max=2**zoom;
 for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const x=baseX+dx,y=baseY+dy,left=x*tileSize-centerPx.x,top=y*tileSize-centerPx.y;if(x<0||y<0||x>=max||y>=max||!size.width||left>=size.width/2||left+tileSize<=-size.width/2||top>=size.height/2||top+tileSize<=-size.height/2)continue;tiles.push({x,y,left,top})}
 function move(dx:number,dy:number){const p=toPixel(point??center,zoom);const next=toPoint(p.x+dx,p.y+dy,zoom);onChange(next);setCenter(next)}
 function keyboard(e:KeyboardEvent<HTMLDivElement>){const delta:Record<string,[number,number]>={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]};if(delta[e.key]){e.preventDefault();move(...delta[e.key])}}
 const marker=point?toPixel(point,zoom):null;
 return <div className="point-map-wrap"><p>{onMarker?'Belgini tanlab, hududdagi demo e’lonlarni ko‘ring.':'Xaritada joyni bosing. Yo‘nalish tugmalari bilan nuqtani sozlash mumkin.'}</p><div ref={mapRef} className="point-map" tabIndex={0} role="application" aria-label={onMarker?'Hududlar xaritasi':'Xaritadan joy tanlash. Yo‘nalish tugmalari bilan nuqtani siljiting.'} onKeyDown={keyboard} onClick={e=>{if(onMarker)return;const rect=e.currentTarget.getBoundingClientRect();const next=toPoint(centerPx.x+e.clientX-rect.left-rect.width/2,centerPx.y+e.clientY-rect.top-rect.height/2,zoom);onChange(next)}}>{tiles.map(t=><span key={`${t.x}-${t.y}`} className="map-tile" style={{left:`calc(50% + ${t.left}px)`,top:`calc(50% + ${t.top}px)`}}><img src={`https://tile.openstreetmap.org/${zoom}/${t.x}/${t.y}.png`} alt="" draggable={false}/></span>)}{marker&&<span aria-hidden="true" className="map-pin" style={{left:`calc(50% + ${marker.x-centerPx.x}px)`,top:`calc(50% + ${marker.y-centerPx.y}px)`}}/>}{markers.map(item=>{const pos=toPixel(item,zoom);const dx=pos.x-centerPx.x,dy=pos.y-centerPx.y;if(Math.abs(dx)>size.width/2-16||Math.abs(dy)>size.height/2-16)return null;return <button key={item.id} type="button" className="map-listing-pin" style={{left:`calc(50% + ${dx}px)`,top:`calc(50% + ${dy}px)`}} aria-label={item.label} onClick={e=>{e.stopPropagation();onMarker?.(item.id)}}><span aria-hidden="true">●</span></button>})}</div><div className="map-toolbar"><button type="button" onClick={()=>setZoom(z=>Math.min(12,z+1))}>Yaqinlashtirish</button><button type="button" onClick={()=>setZoom(z=>Math.max(5,z-1))}>Uzoqlashtirish</button><button type="button" onClick={()=>move(-40,0)} aria-label="G‘arbga siljitish">←</button><button type="button" onClick={()=>move(0,-40)} aria-label="Shimolga siljitish">↑</button><button type="button" onClick={()=>move(0,40)} aria-label="Janubga siljitish">↓</button><button type="button" onClick={()=>move(40,0)} aria-label="Sharqqa siljitish">→</button></div><small><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap hissadorlari</a> · Xarita ochilganda OpenStreetMap xizmatiga ulanadi.</small></div>
}
