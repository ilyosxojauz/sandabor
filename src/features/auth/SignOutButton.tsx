"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from './client';

export function SignOutButton(){
 const [error,setError]=useState('');const [busy,setBusy]=useState(false);const router=useRouter();
 async function signOut(){setBusy(true);setError('');try{const result=await authClient.signOut();if(result.error){setError('Chiqib bo‘lmadi. Qayta urinib ko‘ring.');return}router.replace('/');router.refresh()}catch{setError('Chiqib bo‘lmadi. Qayta urinib ko‘ring.')}finally{setBusy(false)}}
 return <div><button type="button" className="ui-button ui-button--secondary" disabled={busy} onClick={signOut}>{busy?'Kutilmoqda…':'Hisobdan chiqish'}</button>{error&&<p role="alert">{error}</p>}</div>;
}
