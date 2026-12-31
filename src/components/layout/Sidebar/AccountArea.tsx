"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Avatar } from "@/components/ui/Avatar";
import { routes } from "@/config/navigation";
import type { AccountPreview } from "@/types/account";

export function AccountArea({ user, onNavigate }: { user?: AccountPreview; onNavigate?: () => void }) {
  const nav = useTranslations("nav");
  const topbar = useTranslations("topbar");
  const label = user?.displayName ?? nav("login");

  return (
    <Link href={user ? routes.profile : routes.login} className="sidebar-account" onClick={onNavigate} aria-label={label}>
      <Avatar src={user?.avatarUrl} alt={user?.displayName ?? ""} size="sm" />
      <span className="account-text"><strong>{label}</strong><small>{user ? nav("profile") : topbar("guest")}</small></span>
    </Link>
  );
}
