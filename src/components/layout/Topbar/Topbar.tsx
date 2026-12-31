"use client";

import { PanelLeft, Plus } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useShellStore } from "@/stores/use-shell-store";
import { IconButton } from "@/components/ui/IconButton";
import { SearchInput } from "@/components/ui/SearchInput";
import { BrandMark } from "@/components/shared/BrandMark";
import { routes } from "@/config/navigation";
import type { AccountPreview } from "@/types/account";
import { AccountDropdown, LanguageSelector, LocationSelector, NotificationsDropdown } from "./Selectors";

export function Topbar({ user,notifications,unreadNotifications,notificationsUnavailable }: { user?: AccountPreview;notifications:{text:string;href:string;unread:boolean}[];unreadNotifications:number;notificationsUnavailable:boolean }) {
  const t = useTranslations("topbar");
  const nav = useTranslations("nav");
  const collapsed = useShellStore((state) => state.collapsed);
  const setCollapsed = useShellStore((state) => state.setCollapsed);
  const setMobileDrawerOpen = useShellStore((state) => state.setMobileDrawerOpen);
  const listingSelectorOpen = useShellStore((state) => state.listingSelectorOpen);
  const setListingSelectorOpen = useShellStore((state) => state.setListingSelectorOpen);

  function toggleSidebar() {
    if (window.innerWidth < 1200) setMobileDrawerOpen(true);
    else setCollapsed(!collapsed);
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <IconButton label={t("toggleSidebar")} icon={<PanelLeft size={21} strokeWidth={1.9} />} onClick={toggleSidebar} className="sidebar-toggle" />
        <Link href={routes.home} className="mobile-topbar-brand" aria-label="SandaBor, bosh sahifa"><BrandMark /></Link>
        <SearchInput />
      </div>
      <div className="topbar-right">
        <LocationSelector />
        <LanguageSelector />
        <NotificationsDropdown user={Boolean(user)} notifications={notifications} unread={unreadNotifications} unavailable={notificationsUnavailable}/>
        <button type="button" className="create-button" aria-label={nav("create")} aria-haspopup="dialog" aria-expanded={listingSelectorOpen} onClick={() => setListingSelectorOpen(true)}><Plus size={19} strokeWidth={2.3} /><span>{nav("create")}</span></button>
        <AccountDropdown user={user} />
      </div>
    </header>
  );
}
