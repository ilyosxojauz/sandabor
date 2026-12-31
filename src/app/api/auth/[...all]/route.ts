import { toNextJsHandler } from 'better-auth/next-js';
import { getAuth } from '@/lib/auth';
import { mailConfigured } from '@/lib/mail';

async function handle(request:Request){
 const auth=getAuth();
 if(!auth)return Response.json({message:'Kirish xizmati sozlanmagan.'},{status:503});
 const path=new URL(request.url).pathname;
 if(request.method==='POST'&&!mailConfigured()&&['/sign-up/email','/send-verification-email','/request-password-reset'].some(s=>path.endsWith(s)))return Response.json({message:'Email yuborish xizmati sozlanmagan.'},{status:503});
 const handlers=toNextJsHandler(auth);
 const response=await (request.method==='GET'?handlers.GET(request):handlers.POST(request));
 if(path.endsWith('/sign-in/email')&&response.status>=400&&response.status!==429)return Response.json({message:'Kirish amalga oshmadi.'},{status:401});
 if(request.method==='POST'&&['/send-verification-email','/request-password-reset'].some(s=>path.endsWith(s))&&((response.status>=200&&response.status<300)||response.status>=500))return Response.json({message:'Agar hisob mos kelsa, keyingi ko‘rsatmalar email orqali yuborilishi mumkin.'},{status:202});
 return response;
}
export const GET=handle;
export const POST=handle;
