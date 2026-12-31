import districts from './districts.json';

// Open Admin Data, Uzbekistan administrative divisions, CC BY 4.0.
// https://openadmindata.org/uz/ and https://openadmindata.org/uz/districts/
export const locationRegions = [
  {id:'UZB001',name:'Andijon viloyati',legacy:'Andijon'},
  {id:'UZB002',name:'Buxoro viloyati',legacy:'Buxoro'},
  {id:'UZB003',name:'Jizzax viloyati',legacy:'Jizzax'},
  {id:'UZB004',name:'Qashqadaryo viloyati',legacy:'Qashqadaryo'},
  {id:'UZB005',name:'Navoiy viloyati',legacy:'Navoiy'},
  {id:'UZB006',name:'Namangan viloyati',legacy:'Namangan'},
  {id:'UZB007',name:'Samarqand viloyati',legacy:'Samarqand'},
  {id:'UZB008',name:'Surxondaryo viloyati',legacy:'Surxondaryo'},
  {id:'UZB009',name:'Sirdaryo viloyati',legacy:'Sirdaryo'},
  {id:'UZB010',name:'Toshkent shahri',legacy:''},
  {id:'UZB011',name:'Toshkent viloyati',legacy:'Toshkent'},
  {id:'UZB012',name:'Farg‘ona viloyati',legacy:'Farg‘ona'},
  {id:'UZB013',name:'Xorazm viloyati',legacy:'Xorazm'},
  {id:'UZB014',name:'Qoraqalpog‘iston Respublikasi',legacy:'Qoraqalpog‘iston'},
] as const;

export const locationDistricts = districts;
// Approximate administrative centroids from Open Admin Data, never listing addresses.
export const regionCentroids:Record<string,{lat:number;lon:number}> = {
 UZB001:{lat:40.728,lon:72.487},UZB002:{lat:40.229,lon:63.853},UZB003:{lat:40.135,lon:68.065},
 UZB004:{lat:38.906,lon:66.398},UZB005:{lat:40.756,lon:64.943},UZB006:{lat:41.205,lon:71.248},
 UZB007:{lat:39.782,lon:66.475},UZB008:{lat:38.124,lon:67.735},UZB009:{lat:40.655,lon:68.756},
 UZB010:{lat:41.273,lon:69.268},UZB011:{lat:41.273,lon:69.268},UZB012:{lat:40.379,lon:71.395},
 UZB013:{lat:41.579,lon:60.585},UZB014:{lat:43.077,lon:59.064},
};
export function demoRegionDistance(a:string,b:string) {
 const p=regionCentroids[a],q=regionCentroids[b];if(!p||!q)return Infinity;
 const r=Math.PI/180,dlat=(q.lat-p.lat)*r,dlon=(q.lon-p.lon)*r;
 return 2*Math.asin(Math.sqrt(Math.sin(dlat/2)**2+Math.cos(p.lat*r)*Math.cos(q.lat*r)*Math.sin(dlon/2)**2));
}
export function getLocation(id:string) {
  const district=locationDistricts.find(item=>item.id===id);
  const region=locationRegions.find(item=>item.id===(district?.regionId??id));
  if(!region) return undefined;
  return {id, region, district, label:district?`${district.name}, ${region.name}`:region.name};
}
