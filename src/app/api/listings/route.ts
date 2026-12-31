import { publicListings } from '@/features/listings/public-data';
export async function GET(request:Request){
 const result=await publicListings(new URL(request.url).searchParams);
 return Response.json(result,{status:result.invalidCursor?400:result.unavailable?503:200,headers:{'Cache-Control':'no-store'}});
}
export async function POST(request:Request){
 const length=Number(request.headers.get('content-length'));if(!length||length>256_000)return Response.json({error:'Saqlangan e’lonlar ro‘yxati juda katta.'},{status:413});
 const data=await request.text();if(data.length>256_000)return Response.json({error:'Saqlangan e’lonlar ro‘yxati juda katta.'},{status:413});
 const params=new URLSearchParams(data);if(params.get('saved')!=='1')return Response.json({error:'So‘rov noto‘g‘ri.'},{status:400});
 const result=await publicListings(params);
 return Response.json(result,{status:result.invalidCursor?400:result.unavailable?503:200,headers:{'Cache-Control':'no-store'}});
}
