"use client";
import { useState } from 'react';
import { authClient } from './client';

export function VerifyNotice({email,returnTo,mailAvailable}:{email:string;returnTo:string;mailAvailable:boolean}) {
 const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);
 async function resend(){setBusy(true);setMessage('');try{const result=await authClient.sendVerificationEmail({email,callbackURL:`/login?returnTo=${encodeURIComponent(returnTo)}`});setMessage(result.error?'So‘rovni bajarib bo‘lmadi. Keyinroq urinib ko‘ring.':'Agar tasdiqlash talab qilinsa, emailingizni tekshiring. Yetkazilish biroz vaqt olishi mumkin.')}catch{setMessage('Xizmat bilan bog‘lanib bo‘lmadi. Keyinroq urinib ko‘ring.')}finally{setBusy(false)}}
 return <div className="auth-unavailable" role="status"><div><strong>Emailni tasdiqlang</strong><p>Davom etish uchun hisobingiz emailini tasdiqlashingiz kerak.</p>{mailAvailable?<button type="button" disabled={busy} className="text-action" onClick={resend}>{busy?'Kutilmoqda…':'Tasdiqlash havolasini so‘rash'}</button>:<p>Email yuborish xizmati hali sozlanmagan. Hozir tasdiqlash havolasini yuborib bo‘lmaydi.</p>}{message&&<p>{message}</p>}</div></div>;
}
