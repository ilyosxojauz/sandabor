import { redirect } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import { getSession } from '@/features/auth/session';
import { getDatabase } from '@/lib/database';
import { mailConfigured } from '@/lib/mail';
import { VerifyNotice } from '@/features/auth/VerifyNotice';
import { SignOutButton } from '@/features/auth/SignOutButton';
import { Appearance, BlockControl, LocationFields, NotificationFields, PasswordForm, SettingsForm, DeleteAccountForm, EmailChangeForm } from '@/features/settings/SettingsForms';
import { revokeDevice } from '@/features/settings/actions';

export default async function SettingsPage(){
 const session=await getSession();
 if(!session?.user)redirect('/login?returnTo=%2Fsettings');
 const db=getDatabase();if(!db)return <p>Sozlamalarni yuklab bo‘lmadi.</p>;
 const id=session.user.id;
 const t=await getTranslations("settings");
 const [settings,accounts,sessions,locale]=await Promise.all([
  db.userSettings.findUnique({where:{userId:id}}),
  db.account.findMany({where:{userId:id},select:{providerId:true}}),
  db.session.findMany({where:{userId:id,expiresAt:{gt:new Date()}},orderBy:{updatedAt:'desc'},select:{id:true,userAgent:true,updatedAt:true}}),
  getLocale(),
 ]);
 const blocked=await db.user.findMany({where:{id:{in:settings?.blockedIds??[]}},select:{id:true,name:true}});
 return <div className="activity-page user-settings"><h1 className="page-title">{t("title")}</h1><nav className="category-subnav" aria-label="Sozlama bo‘limlari"><a href="#edit">{t("profile")}</a><a href="#security">{t("security")}</a><a href="#appearance">{t("appearance")}</a><a href="#notifications">{t("notifications")}</a><a href="#privacy">{t("privacy")}</a></nav>
 <section id="edit" className="activity-card"><h2>{t("profile")}</h2><SettingsForm section="profile">
 <label>{t("avatar")}<input type="file" name="avatar" accept="image/jpeg,image/png,image/webp"/></label>{session.user.image&&<label><input type="checkbox" name="removeAvatar"/> {t("removeAvatar")}</label>}
 <label>{t("name")}<input name="name" defaultValue={session.user.name} required minLength={2} maxLength={100}/></label>
 <label>{t("displayName")}<input name="displayName" defaultValue={settings?.displayName} maxLength={80}/></label>
 <label>{t("phone")}<input name="phone" type="tel" defaultValue={settings?.phone} maxLength={23}/></label>
 <label>{t("bio")}<textarea name="bio" defaultValue={settings?.bio} maxLength={500}/></label>
 <LocationFields initial={settings?.locationId??''}/>
 </SettingsForm></section>
 <section id="security" className="activity-card"><h2>{t("security")}</h2><p>{session.user.email} · {session.user.emailVerified?t("verified"):t("unverified")}</p>
 {!session.user.emailVerified&&<VerifyNotice email={session.user.email} returnTo="/settings" mailAvailable={mailConfigured()}/>}
 <EmailChangeForm available={mailConfigured()}/><p>Google hisobi {accounts.some(a=>a.providerId==='google')?'ulangan':'ulanmagan'}.</p>{accounts.some(a=>a.providerId==='credential')&&<PasswordForm/>}
 <h3>{t("sessions")}</h3>{sessions.map(device=><div className="settings-device" key={device.id}><div>{device.userAgent?.slice(0,120)||'Noma’lum brauzer'}<br/><time dateTime={device.updatedAt.toISOString()}>{device.updatedAt.toLocaleString(locale,{timeZone:'Asia/Tashkent'})}</time></div>{session.session.id===device.id?<strong>{t("current")}</strong>:<form action={revokeDevice}><input type="hidden" name="id" value={device.id}/><button className="ui-button ui-button--secondary">{t("revoke")}</button></form>}</div>)}<SignOutButton/>{accounts.some(a=>a.providerId==="credential")&&<DeleteAccountForm/>}</section>
 <section id="appearance" className="activity-card"><h2>{t("appearance")}</h2><Appearance locale={locale}/></section>
 <section id="notifications" className="activity-card"><h2>{t("inApp")}</h2><NotificationFields muted={settings?.mutedEvents??[]}/></section>
 <section id="privacy" className="activity-card"><h2>{t("privacy")}</h2><SettingsForm section="privacy"><label><input type="checkbox" name="profilePublic" defaultChecked={settings?.profilePublic}/> {t("publicProfile")}</label><label><input type="checkbox" name="phonePublic" defaultChecked={settings?.phonePublic}/> {t("publicPhone")}</label><label><input type="checkbox" name="locationPublic" defaultChecked={settings?.locationPublic}/> {t("publicArea")}</label></SettingsForm>
 <h3>{t("blocked")}</h3>{blocked.length===0?<p>{t("emptyBlocked")}</p>:blocked.map(user=><div className="settings-device" key={user.id}><span>{user.name}</span><BlockControl id={user.id} blocked/></div>)}</section></div>;
}
