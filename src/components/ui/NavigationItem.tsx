"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import type { NavigationEntry } from "@/config/navigation";
import { Tooltip } from "./Tooltip";

export function NavigationItem({ item, onNavigate, drawer = false }: { item: NavigationEntry; onNavigate?: () => void; drawer?: boolean }) {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const label = t(item.key);
  const active = pathname === item.href;
  const Icon = item.icon;

  const link = <Link href={item.href} onClick={onNavigate} className={`nav-item ${active ? "nav-item--active" : ""}`} aria-current={active ? "page" : undefined} aria-label={label}>
    <Icon size={21} strokeWidth={1.9} aria-hidden="true" />
    <span className="nav-label">{label}</span>
  </Link>;

  return drawer ? link : <Tooltip label={label} compactOnly>{link}</Tooltip>;
}
