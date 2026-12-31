"use client";
import { useState } from 'react';
import { changeAccount } from './actions';
export function AccountAction({id,suspended}:{id:string;suspended:boolean}){
 const [confirm,setConfirm]=useState(false);
 return <details onToggle={e=>setConfirm(e.currentTarget.open)}><summary>{suspended?'Hisobni tiklash':'Hisobni to‘xtatish'}</summary>{confirm&&<form action={changeAccount} className="create-form"><input type="hidden" name="id" value={id}/><input type="hidden" name="action" value={suspended?'restore':'suspend'}/><label>Sabab<textarea name="reason" minLength={10} maxLength={1000} required/></label><p>Ushbu amal audit tarixiga yoziladi{suspended?'.':' va sessiyalar bekor qilinadi.'}</p><button className="ui-button ui-button--secondary" type="submit">{suspended?'Tiklashni tasdiqlash':'To‘xtatishni tasdiqlash'}</button></form>}</details>;
}
