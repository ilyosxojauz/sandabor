"use client";
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { authClient } from './client';

export function ResetPasswordForm({token}:{token:string}){
 const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');const [message,setMessage]=useState('');const [complete,setComplete]=useState(false);const [busy,setBusy]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(password!==confirm){setMessage('Parollar mos kelmadi.');return}setBusy(true);setMessage('');try{const result=await authClient.resetPassword({newPassword:password,token});if(result.error){setMessage('Havola yaroqsiz yoki muddati tugagan. Yangi havola so‘rang.');return}setPassword('');setConfirm('');setComplete(true);window.history.replaceState(null,'','/reset-password');}catch{setMessage('Parolni o‘zgartirib bo‘lmadi. Keyinroq urinib ko‘ring.')}finally{setBusy(false)}}
 return <div className="auth-page"><div className="auth-panel"><h1>Yangi parol</h1>{complete?<p role="status">Parol yangilandi. Hisobingizga yangi parol bilan kiring.</p>:!token?<p>Havola yaroqsiz yoki muddati tugagan. Yangi havola so‘rang.</p>:<form className="auth-form" onSubmit={submit}><label>Yangi parol<input className="ui-input" type="password" autoComplete="new-password" required minLength={10} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)}/></label><label>Parolni takrorlang<input className="ui-input" type="password" autoComplete="new-password" required minLength={10} maxLength={128} value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>{message&&<p role="alert">{message}</p>}<button type="submit" disabled={busy} className="ui-button ui-button--primary">{busy?'Kutilmoqda…':'Parolni yangilash'}</button></form>}<Link className="auth-home" href={complete?'/login':'/forgot-password'}>{complete?'Kirish':'Yangi havola so‘rash'}</Link></div></div>;
}
