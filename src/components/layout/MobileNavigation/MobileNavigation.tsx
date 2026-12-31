"use client";

import Link from "next/link";
import { House, MessageCircle, Plus, Search, UserRound } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useShellStore } from "@/stores/use-shell-store";
import { routes } from "@/config/navigation";

export function MobileNavigation() {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const searchFocused = useShellStore((state) => state.searchFocused);
  const listingSelectorOpen = useShellStore((state) => state.listingSelectorOpen);
  const setListingSelectorOpen = useShellStore((state) => state.setListingSelectorOpen);
  const common = useTranslations("common");

  return (
    <nav className="mobile-navigation" aria-label={common("mobileNavigation")}>
      <Link href={routes.home} className={`mobile-nav-item ${pathname === routes.home ? "mobile-nav-item--active" : ""}`} aria-current={pathname === routes.home ? "page" : undefined}><House size={21} strokeWidth={1.9} /><span>{t("home")}</span></Link>
      <button type="button" className={`mobile-nav-item ${searchFocused ? "mobile-nav-item--active" : ""}`} aria-pressed={searchFocused} onClick={() => window.dispatchEvent(new Event("sandabor:focus-search"))}><Search size={21} strokeWidth={1.9} /><span>{t("search")}</span></button>
      <button type="button" className={`mobile-nav-item mobile-nav-item--create ${listingSelectorOpen || pathname.startsWith("/create/") ? "mobile-nav-item--active" : ""}`} aria-haspopup="dialog" aria-expanded={listingSelectorOpen} onClick={() => setListingSelectorOpen(true)}><span className="mobile-create-icon"><Plus size={24} strokeWidth={2.2} /></span><span>{t("create")}</span></button>
      <Link href={routes.messages} className={`mobile-nav-item ${pathname === routes.messages ? "mobile-nav-item--active" : ""}`} aria-current={pathname === routes.messages ? "page" : undefined}><MessageCircle size={21} strokeWidth={1.9} /><span>{t("messages")}</span></Link>
      <Link href={routes.profile} className={`mobile-nav-item ${pathname === routes.profile ? "mobile-nav-item--active" : ""}`} aria-current={pathname === routes.profile ? "page" : undefined}><UserRound size={21} strokeWidth={1.9} /><span>{t("profile")}</span></Link>
    </nav>
  );
}
