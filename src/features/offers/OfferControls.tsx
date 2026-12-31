"use client";
import { useActionState } from 'react';
import { transitionOffer } from './actions';

export function OfferControls({id,isOwner,isSender,rental}:{id:string;isOwner:boolean;isSender:boolean;rental:boolean}){
 const [state,action,busy]=useActionState(transitionOffer,{error:''});
 return <form action={action} className="offer-controls"><input type="hidden" name="id" value={id}/>{isOwner&&<>{rental&&<label className="check-label"><input type="checkbox" name="ack"/>Narx, garov, buyum qiymati va qaytarish shartlarini ko‘rib chiqdim.</label>}<button type="submit" name="action" value="ACCEPT" className="ui-button ui-button--primary" disabled={busy}>Qabul qilish</button><button type="submit" name="action" value="DECLINE" className="ui-button ui-button--secondary" disabled={busy}>Rad etish</button></>}{isSender&&<button type="submit" name="action" value="WITHDRAW" className="ui-button ui-button--secondary" disabled={busy}>Taklifni qaytarib olish</button>}{state.error&&<p role="alert">{state.error}</p>}</form>;
}
