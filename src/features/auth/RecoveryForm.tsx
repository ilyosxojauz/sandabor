"use client";
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { authClient } from './client';

export function RecoveryForm({mailAvailable}:{mailAvailable:boolean}){
 const [email,setEmail]=useState('');const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setMessage('');try{const result=await authClient.requestPasswordReset({email,redirectTo:'/reset-password'});setMessage(result.error?'So‘rovni bajarib bo‘lmadi. Keyinroq urinib ko‘ring.':'Agar ma’lumotlaringiz mos kelsa, emailingizni tekshiring. Yetkazilish biroz vaqt olishi mumkin.')}catch{setMessage('Xizmat bilan bog‘lanib bo‘lmadi. Keyinroq urinib ko‘ring.')}finally{setBusy(false)}}
 return <div className="auth-page"><div className="auth-panel"><h1>Parolni tiklash</h1><p>Hisobingizga tegishli emailni kiriting.</p>{mailAvailable?<form className="auth-form" onSubmit={submit}><label>Email<input className="ui-input" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><button type="submit" className="ui-button ui-button--primary" disabled={busy}>{busy?'Kutilmoqda…':'Davom etish'}</button>{message&&<p role="status">{message}</p>}</form>:<div className="auth-unavailable"><p>Email yuborish xizmati sozlanmagan. Parolni tiklash hozircha mavjud emas.</p></div>}<Link className="auth-home" href="/login">Kirishga qaytish</Link></div></div>;
}
