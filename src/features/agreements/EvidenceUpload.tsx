"use client";
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export function EvidenceUpload({disputeId}:{disputeId:string}){
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const router=useRouter();
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();const form=event.currentTarget;setBusy(true);setMessage('');
  try{const response=await fetch('/api/disputes/'+disputeId+'/evidence',{method:'POST',body:new FormData(form)});const result=await response.json() as {error?:string};if(!response.ok){setMessage(result.error??'Rasm yuklanmadi.');return}form.reset();setMessage('Rasmli dalil saqlandi.');router.refresh()}catch{setMessage('Rasm yuklanmadi. Ulanishni tekshiring.')}finally{setBusy(false)}
 }
 return <form className="create-form agreement-form" onSubmit={submit}><label>Maxfiy rasmli dalil<input type="file" name="file" accept="image/jpeg,image/png,image/webp" required/></label><label>Rasm izohi<textarea name="detail" minLength={10} maxLength={3000} required/></label><p>JPEG, PNG yoki WebP, 5 MB gacha. Rasm faqat ishtirokchilar va moderatorlarga ko‘rinadi. Mahalliy sinov ombori ishlatiladi.</p><button className="ui-button ui-button--secondary" disabled={busy}>{busy?'Yuklanmoqda…':'Rasmni dalil sifatida saqlash'}</button>{message&&<p role="status">{message}</p>}</form>;
}
