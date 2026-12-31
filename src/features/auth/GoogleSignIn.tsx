"use client";
import { useState } from 'react';
import { authClient } from './client';

export function GoogleSignIn({available,returnTo,register,failed}:{available:boolean;returnTo:string;register:boolean;failed:boolean}) {
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 async function signIn(){
  if(!available||busy)return;
  setBusy(true);setError('');
  const errorURL='/login?'+new URLSearchParams({returnTo,mode:register?'register':'login',oauth:'failed'});
  try{
   const result=await authClient.signIn.social({provider:'google',callbackURL:returnTo,newUserCallbackURL:returnTo,errorCallbackURL:errorURL});
   if(result.error){setError('Google orqali kirish amalga oshmadi. Qayta urinib ko‘ring yoki avvalgi kirish usulingizdan foydalaning.');setBusy(false)}
  }catch{setError('Kirish xizmati bilan bog‘lanib bo‘lmadi. Qayta urinib ko‘ring.');setBusy(false)}
 }
 return <div className="google-auth"><button type="button" className="google-auth-button" disabled={!available||busy} onClick={signIn} aria-describedby={!available?'google-unavailable':undefined}>
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z"/><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.97-3.38.97-2.6 0-4.8-1.76-5.59-4.12H3.06v2.59A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.41 13.93a6 6 0 0 1 0-3.86V7.48H3.06a10 10 0 0 0 0 9.04l3.35-2.59Z"/><path fill="#EA4335" d="M12 5.95c1.47 0 2.79.51 3.82 1.51l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.94 5.48l3.35 2.59A5.98 5.98 0 0 1 12 5.95Z"/></svg>
  {busy?'Google’ga yo‘naltirilmoqda…':'Google bilan davom etish'}
 </button>{!available&&<p id="google-unavailable" className="auth-provider-note">Google orqali kirish hozircha sozlanmagan. Email orqali mavjud hisobingizga kirishingiz mumkin.</p>}{(error||failed)&&<p className="auth-error" role="alert">{error||'Google orqali kirish yakunlanmadi. Qayta urinib ko‘ring yoki avvalgi kirish usulingizdan foydalaning.'}</p>}<div className="auth-divider"><span>yoki email orqali</span></div></div>;
}
