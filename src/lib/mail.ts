import 'server-only';

export function mailConfigured(){return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)}

export async function sendAuthMail({to,url,kind}:{to:string;url:string;kind:'verify'|'reset'|'change-email'}){
 const apiKey=process.env.RESEND_API_KEY,from=process.env.EMAIL_FROM;
 if(!apiKey||!from)throw new Error('EMAIL_DELIVERY_UNAVAILABLE');
 const action={verify:'emailingizni tasdiqlash',reset:'parolni tiklash','change-email':'email manzilini almashtirish'}[kind];
 const subject=`SandaBor: ${action}`;
 const text=`So‘ralgan amal (${action}) uchun havolani oching:\n${url}\nAgar buni siz so‘ramagan bo‘lsangiz, xabarni e’tiborsiz qoldiring.`;
 try{const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:[to],subject,text}),signal:AbortSignal.timeout(10000),cache:'no-store'});if(!response.ok)throw new Error('EMAIL_DELIVERY_FAILED')}catch{throw new Error('EMAIL_DELIVERY_FAILED')}
}
