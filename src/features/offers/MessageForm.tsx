"use client";
import { useActionState, useEffect, useRef } from 'react';
import { sendMessage } from './actions';
export function MessageForm({id}:{id:string}){
 const [state,action,busy]=useActionState(sendMessage,{error:'',sent:false});const ref=useRef<HTMLFormElement>(null);
 useEffect(()=>{if(state.sent)ref.current?.reset()},[state]);
 return <form action={action} ref={ref} className="message-form"><input type="hidden" name="id" value={id}/><label htmlFor="message-body">Xabar</label><textarea id="message-body" name="body" required minLength={1} maxLength={3000} placeholder="Xabaringizni yozing"/>{state.error&&<p role="alert">{state.error}</p>}<button className="ui-button ui-button--primary" disabled={busy}>{busy?'Yuborilmoqda…':'Xabar yuborish'}</button></form>;
}
