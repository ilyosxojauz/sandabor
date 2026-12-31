import { resolveAdministrativeArea } from '@/features/location/resolve';

export async function POST(request:Request) {
  const endpoint=process.env.LOCATION_REVERSE_URL;
  if (!endpoint) return Response.json({error:'unavailable'}, {status:503,headers:{'Cache-Control':'no-store'}});
  let lat:number,lon:number;
  try { const body=await request.json();lat=Number(body.lat);lon=Number(body.lon); } catch { return Response.json({error:'invalid'}, {status:400}); }
  if (!Number.isFinite(lat)||!Number.isFinite(lon)||lat<37||lat>46||lon<55||lon>74) return Response.json({error:'invalid'}, {status:400});
  try {
    const url=new URL(endpoint);
    if (!['https:','http:'].includes(url.protocol)) throw new Error('invalid endpoint');
    if (url.protocol === 'http:' && !['localhost','127.0.0.1','[::1]'].includes(url.hostname)) throw new Error('insecure endpoint');
    if (url.hostname === 'nominatim.openstreetmap.org') throw new Error('public service is not configured for this application');
    url.searchParams.set('lat',String(lat));url.searchParams.set('lon',String(lon));url.searchParams.set('format','jsonv2');url.searchParams.set('zoom','10');url.searchParams.set('accept-language','uz,en');
    const headers:Record<string,string>={'User-Agent':'SandaBor/1.0 (location lookup)'};
    if(process.env.LOCATION_REVERSE_TOKEN) headers.Authorization=`Bearer ${process.env.LOCATION_REVERSE_TOKEN}`;
    const response=await fetch(url,{headers,cache:'no-store',signal:AbortSignal.timeout(8000)});
    if(!response.ok) throw new Error('provider unavailable');
    const result=await response.json();
    const id=resolveAdministrativeArea(result.address??{});
    return Response.json(id?{id}:{error:'unresolved'},{status:id?200:422,headers:{'Cache-Control':'no-store'}});
  } catch { return Response.json({error:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}}); }
}
