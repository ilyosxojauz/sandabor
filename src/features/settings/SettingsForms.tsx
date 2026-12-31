"use client";
import { useActionState, useState, type FormEvent, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { authClient } from '@/features/auth/client';
import { useShellStore } from '@/stores/use-shell-store';
import { locationRegions,locationDistricts } from '@/features/location/locations';
import { changeBlock, closeAccount, saveSettings } from './actions';
import { notificationLabels } from './preferences';

export function SettingsForm({section,children}:{section:string;children:ReactNode}){
 const t=useTranslations("settings");
 const [message,submit,pending]=useActionState(saveSettings,'');
 return <form action={submit} className="create-form"><input type="hidden" name="section" value={section}/>{children}<button className="ui-button ui-button--primary" disabled={pending}>{t("save")}</button>{message&&<p role="status">{message}</p>}</form>;
}

export function LocationFields({initial}:{initial:string}){
 const t=useTranslations("settings");
 const [region,setRegion]=useState(locationDistricts.find(d=>d.id===initial)?.regionId??initial);
 const [district,setDistrict]=useState(initial!==region?initial:'');
 return <><label>{t("region")}<select value={region} onChange={e=>{setRegion(e.target.value);setDistrict('')}}><option value="">{t("unset")}</option>{locationRegions.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label><label>{t("district")}<select value={district} onChange={e=>setDistrict(e.target.value)}><option value="">{t("unset")}</option>{locationDistricts.filter(d=>d.regionId===region).map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label><input type="hidden" name="locationId" value={district||region}/></>;
}
export function Appearance({locale}:{locale:string}){
 const t=useTranslations("settings");
 const router=useRouter();
 const collapsed=useShellStore(s=>s.collapsed);
 const setCollapsed=useShellStore(s=>s.setCollapsed);
 const [theme,setTheme]=useState('system');
 const [ready,setReady]=useState(false);
 return <div className="create-form" ref={node=>{if(node&&!ready){setReady(true);try{setTheme(localStorage.getItem('sandabor-theme')||'system')}catch{}}}}>
  <label>{t("theme")}<select value={theme} onChange={e=>{const value=e.target.value;setTheme(value);document.documentElement.dataset.theme=value;try{localStorage.setItem('sandabor-theme',value)}catch{}}}><option value="system">{t("system")}</option><option value="light">{t("light")}</option><option value="dark">{t("dark")}</option></select></label>
  <label><input type="checkbox" checked={collapsed} onChange={e=>setCollapsed(e.target.checked)}/> {t("compact")}</label>
  <label>{t("language")}<select value={locale} onChange={e=>{document.cookie='sandabor-locale='+e.target.value+'; Path=/; Max-Age=31536000; SameSite=Lax';router.refresh()}}><option value="uz">O‘zbekcha</option><option value="ru">Русский</option></select></label>
 </div>;
}
export function NotificationFields({muted}:{muted:string[]}){
 const t=useTranslations("settings");
 return <SettingsForm section="notifications">{Object.keys(notificationLabels).map(key=><label key={key}><input type="checkbox" name={key} defaultChecked={!muted.includes(key)}/> {t(key as keyof typeof notificationLabels)}</label>)}</SettingsForm>;
}
export function BlockControl({id,blocked=false}:{id:string;blocked?:boolean}){
 const t=useTranslations("settings");
 const [message,submit,pending]=useActionState(changeBlock,'');
 return <form action={submit}><input type="hidden" name="id" value={id}/><input type="hidden" name="operation" value={blocked?'unblock':'block'}/><button className="ui-button ui-button--secondary" disabled={pending}>{blocked?t("unblock"):t("block")}</button>{message&&<p role="status">{message}</p>}</form>;
}
export function PasswordForm(){
 const t=useTranslations("settings");
 const [notice,setNotice]=useState('');const [busy,setBusy]=useState(false);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=event.currentTarget;const body=new FormData(form);setBusy(true);
  try{const result=await authClient.changePassword({currentPassword:String(body.get('old')),newPassword:String(body.get('new')),revokeOtherSessions:true});setNotice(result.error?'Parol o‘zgarmadi. Ma’lumotni tekshiring.':'Parol yangilandi. Boshqa seanslar yakunlandi.');if(!result.error)form.reset();}catch{setNotice('Parol o‘zgarmadi. Qayta urinib ko‘ring.');}finally{setBusy(false)}
 }
 return <form className="create-form" onSubmit={submit}><label>{t("oldPassword")}<input type="password" name="old" autoComplete="current-password" required/></label><label>{t("newPassword")}<input type="password" name="new" autoComplete="new-password" minLength={10} maxLength={128} required/></label><button className="ui-button ui-button--secondary" disabled={busy}>{t("changePassword")}</button>{notice&&<p role="status">{notice}</p>}</form>;
}

export function DeleteAccountForm(){
 const t=useTranslations("settings");
 const [message,submit,pending]=useActionState(closeAccount,'');
 return <details><summary>{t("close")}</summary><form className="create-form" action={submit}><p>Profil ma’lumotlari va kirish huquqi o‘chiriladi. Yakunlangan kelishuv tarixi ishtirokchilar uchun saqlanadi.</p><label>{t("oldPassword")}<input type="password" name="password" autoComplete="current-password" required maxLength={128}/></label><label><input type="checkbox" name="confirm" required/> {t("closeConfirm")}</label><button className="ui-button ui-button--secondary" disabled={pending}>{t("close")}</button>{message&&<p role="status">{message}</p>}</form></details>;
}

export function EmailChangeForm({available}:{available:boolean}){
 const t=useTranslations("settings");
 const [notice,setNotice]=useState('');const [busy,setBusy]=useState(false);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const newEmail=String(new FormData(event.currentTarget).get('newEmail'));
  setBusy(true);setNotice('');
  try{
   const result=await authClient.changeEmail({newEmail,callbackURL:'/settings#security'});
   setNotice(result.error?'Emailni almashtirish so‘rovi bajarilmadi.':'Agar so‘rov qabul qilingan bo‘lsa, tasdiqlash uchun pochta qutingizni tekshiring.');
  }catch{setNotice('Email xizmatiga ulanib bo‘lmadi.');}
  finally{setBusy(false);}
 }
 return <details><summary>{t("changeEmail")}</summary>{available?<form className="create-form" onSubmit={submit}><label>{t("newEmail")}<input type="email" name="newEmail" autoComplete="email" required maxLength={254}/></label><button className="ui-button ui-button--secondary" disabled={busy}>{t("requestChange")}</button>{notice&&<p role="status">{notice}</p>}</form>:<p>{t("mailUnavailable")}</p>}</details>;
}
