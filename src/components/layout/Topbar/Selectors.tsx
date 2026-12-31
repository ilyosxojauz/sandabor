"use client";

import { ArrowRight, Bell, Check, ChevronDown, CircleUserRound, Globe2, LogIn, LogOut, MapPin, UserPlus, UserRound } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Dropdown, DropdownItem } from "@/components/ui/Dropdown";
import { useDiscovery } from "@/features/discovery/store";
import { Avatar } from "@/components/ui/Avatar";
import { routes } from "@/config/navigation";
import type { AccountPreview } from "@/types/account";
import { getLocation } from "@/features/location/locations";
import { authClient } from '@/features/auth/client';
import { safeReturnTo } from '@/features/auth/return-to';

export function LocationSelector() {
 const placeId = useDiscovery(s => s.placeId);
 const setOpen = useDiscovery(s => s.setLocationOpen);
 return <button type="button" className="dropdown-trigger location-selector" onClick={() => setOpen(true)} aria-label="Joylashuvni tanlash"><MapPin size={19}/><span className="utility-label location-label">{getLocation(placeId)?.district?.name ?? getLocation(placeId)?.region.name ?? 'O‘zbekiston'}</span><ChevronDown size={16}/></button>;
}

export function LanguageSelector() {
  const t = useTranslations("topbar");
  const locale = useLocale();
  const router = useRouter();

  function choose(nextLocale: "uz" | "ru", close: () => void) {
    // eslint-disable-next-line react-hooks/immutability
    document.cookie = `sandabor-locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    close();
    router.refresh();
  }

  return (
    <Dropdown
      label={t("language")}
      className="language-selector"
      panelClassName="language-menu"
      trigger={<><Globe2 size={19} strokeWidth={1.9} /><span className="utility-label">{locale.toUpperCase()}</span><ChevronDown className="utility-chevron" size={16} /></>}
    >
      {(close) => (
        <>
          <p className="dropdown-heading">{t("language")}</p>
          <DropdownItem selected={locale === "uz"} onClick={() => choose("uz", close)}><span>O‘zbekcha</span>{locale === "uz" && <Check size={17} className="item-check" />}</DropdownItem>
          <DropdownItem selected={locale === "ru"} onClick={() => choose("ru", close)}><span>{locale === "ru" ? "Русский" : "Ruscha"}</span>{locale === "ru" && <Check size={17} className="item-check" />}</DropdownItem>
        </>
      )}
    </Dropdown>
  );
}

export function NotificationsDropdown({user,notifications,unread,unavailable}:{user:boolean;notifications:{text:string;href:string;unread:boolean}[];unread:number;unavailable:boolean}) {
  const t = useTranslations("topbar");
  const nav = useTranslations("nav");
  return (
    <Dropdown label={unread?nav("notifications")+' · '+unread+' ta yangi':nav("notifications")} role="dialog" className="notifications-selector" panelClassName="notifications-menu" trigger={<><Bell size={20} strokeWidth={1.9} />{unread>0&&<span className="notification-dot" aria-hidden="true"/>}</>}>
      {(close) => (
        <>
          <p className="dropdown-heading">{nav("notifications")}</p>
          {!user?<div className="empty-state"><p>Bildirishnomalarni ko‘rish uchun kiring.</p><Link href="/login?returnTo=%2Fnotifications" onClick={close}>Kirish</Link></div>:unavailable?<div className="empty-state">Bildirishnomalarni yuklab bo‘lmadi.</div>:notifications.length===0?<div className="empty-state"><Bell size={24} strokeWidth={1.5} /><strong>{t("notificationsEmpty")}</strong><span>{t("notificationsHint")}</span></div>:notifications.map((n,i)=><Link key={i} href={n.href} onClick={close} className="notification-preview">{n.unread&&<span aria-label="Yangi">● </span>}{n.text}</Link>)}
          {user&&<Link href="/notifications" className="dropdown-item" onClick={close}>Barcha bildirishnomalar</Link>}
        </>
      )}
    </Dropdown>
  );
}

export function AccountDropdown({ user }: { user?: AccountPreview }) {
  const t = useTranslations("topbar");
  const nav = useTranslations("nav");
  const router=useRouter();
  const pathname=usePathname();const search=useSearchParams();
  const returnTo=safeReturnTo(pathname==='/login'?search.get('returnTo'):pathname+(search.get('action')?'?action='+search.get('action'):''));
  const loginHref='/login?'+new URLSearchParams({returnTo});
  return (
    <Dropdown label={t("account")} className="account-selector" panelClassName="account-menu" trigger={user ? <Avatar src={user.avatarUrl} alt={user.displayName} size="sm" /> : <UserRound size={20} strokeWidth={1.9} />}>
      {(close) => (
        <>
          <div className="account-menu-header"><CircleUserRound size={34} strokeWidth={1.5} aria-hidden="true"/><div><strong>{user?.displayName ?? 'Xush kelibsiz!'}</strong><span>{user ? nav("profile") : 'Siz mehmon sifatida ko‘ryapsiz.'}</span></div></div>
          {!user&&<p className="account-menu-description">Taklif yuborish, e’lon berish va suhbatlashish uchun hisobingizga kiring.</p>}
          <div className="dropdown-divider" />
          {user?<Link href={routes.profile} role="menuitem" className="dropdown-item" onClick={close}><UserRound size={18}/><span>{nav("profile")}</span></Link>:<div className="account-menu-actions" role="group" aria-label="Hisobga kirish"><Link href={loginHref} role="menuitem" className="dropdown-item account-login" onClick={close}><LogIn size={19}/><span>Kirish</span><ArrowRight size={17}/></Link><Link href={loginHref+'&mode=register'} role="menuitem" className="dropdown-item account-register" onClick={close}><UserPlus size={19}/><span>Ro‘yxatdan o‘tish</span></Link></div>}
          {user&&<DropdownItem onClick={()=>{void authClient.signOut({fetchOptions:{onSuccess:()=>{close();router.push('/');router.refresh()}}})}}><LogOut size={18}/><span>Chiqish</span></DropdownItem>}
        </>
      )}
    </Dropdown>
  );
}
