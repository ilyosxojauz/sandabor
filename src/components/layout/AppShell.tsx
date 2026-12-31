"use client";

import { useEffect, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Drawer } from "@/components/ui/Drawer";
import { Sidebar, SidebarContent } from "./Sidebar/Sidebar";
import { Topbar } from "./Topbar/Topbar";
import { MobileNavigation } from "./MobileNavigation/MobileNavigation";
import { ListingTypeSelector } from "./ListingTypeSelector/ListingTypeSelector";
import { LocationPicker } from "@/features/discovery/LocationPicker";
import { useShellStore } from "@/stores/use-shell-store";
import type { AccountPreview } from "@/types/account";
import { useDiscovery } from "@/features/discovery/store";

export function AppShell({ children, user, notifications, unreadNotifications, notificationsUnavailable }: { children: ReactNode; user?: AccountPreview; notifications:{text:string;href:string;unread:boolean}[];unreadNotifications:number;notificationsUnavailable:boolean }) {
  const common = useTranslations("common");
  const mobileDrawerOpen = useShellStore((state) => state.mobileDrawerOpen);
  const setMobileDrawerOpen = useShellStore((state) => state.setMobileDrawerOpen);
  const hydrateCollapsed = useShellStore((state) => state.hydrateCollapsed);
  const restorePlace = useDiscovery((state) => state.restorePlace);

  useEffect(() => hydrateCollapsed(), [hydrateCollapsed]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('place');
    if (id !== null) useDiscovery.getState().setPlace(id === 'all' ? '' : id);
    else if (params.has('region')) useDiscovery.getState().setRegion(params.get('region') ?? '');
    else restorePlace();
  }, [restorePlace]);
  useEffect(() => {
    function closeOnDesktop() {
      if (window.innerWidth >= 1200) setMobileDrawerOpen(false);
    }
    window.addEventListener("resize", closeOnDesktop);
    return () => window.removeEventListener("resize", closeOnDesktop);
  }, [setMobileDrawerOpen]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">{common("skipToContent")}</a>
      <Sidebar user={user} />
      <div className="app-main-column">
        <Topbar user={user} notifications={notifications} unreadNotifications={unreadNotifications} notificationsUnavailable={notificationsUnavailable} />
        <main id="main-content" className="main-content" tabIndex={-1}>{children}</main>
      </div>
      <MobileNavigation />
      <Drawer open={mobileDrawerOpen} onClose={() => setMobileDrawerOpen(false)} title={common("drawerTitle")}>
        <SidebarContent drawer user={user} onNavigate={() => setMobileDrawerOpen(false)} />
      </Drawer>
      <ListingTypeSelector />
      <LocationPicker />
    </div>
  );
}
