"use client";

import { useTranslations } from "next-intl";
import { Brand } from "@/components/shared/Brand";
import { NavigationItem } from "@/components/ui/NavigationItem";
import { primaryNavigation, personalNavigation, secondaryNavigation } from "@/config/navigation";
import { LocationSelector, LanguageSelector } from "@/components/layout/Topbar/Selectors";
import { AccountArea } from "./AccountArea";
import type { AccountPreview } from "@/types/account";

export function SidebarContent({ onNavigate, drawer = false, user }: { onNavigate?: () => void; drawer?: boolean; user?: AccountPreview }) {
  const t = useTranslations("nav");
  const common = useTranslations("common");

  return (
    <div className={`sidebar-inner ${drawer ? "sidebar-inner--drawer" : ""}`}>
      <div className="sidebar-brand"><Brand onNavigate={onNavigate} /></div>
      <nav className="sidebar-nav" aria-label={t("main")}>
        <div className="nav-group">
          <p className="nav-section-label">{t("main")}</p>
          {primaryNavigation.map((item) => <NavigationItem key={item.key} item={item} onNavigate={onNavigate} drawer={drawer} />)}
        </div>
        <div className="nav-group">
          <p className="nav-section-label">{t("personal")}</p>
          {personalNavigation.map((item) => <NavigationItem key={item.key} item={item} onNavigate={onNavigate} drawer={drawer} />)}
        </div>
      </nav>
      <div className="sidebar-bottom">
        <div className="drawer-utilities"><LocationSelector /><LanguageSelector /></div>
        <nav aria-label={common("additionalNavigation")}>
          {secondaryNavigation.map((item) => <NavigationItem key={item.key} item={item} onNavigate={onNavigate} drawer={drawer} />)}
        </nav>
        <AccountArea user={user} onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export function Sidebar({ user }: { user?: AccountPreview }) {
  const common = useTranslations("common");
  return <aside className="sidebar" aria-label={common("sidebar")}><SidebarContent user={user} /></aside>;
}
