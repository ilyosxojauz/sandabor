"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { KeyboardEvent } from "react";
import { listingTypeOptions } from "@/config/listing-types";
import { Modal } from "@/components/ui/Modal";
import { useShellStore } from "@/stores/use-shell-store";

export function ListingTypeSelector() {
  const t = useTranslations("listingSelector");
  const open = useShellStore((state) => state.listingSelectorOpen);
  const setOpen = useShellStore((state) => state.setListingSelectorOpen);

  function moveBetweenOptions(event: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(event.key)) return;
    const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>("a"));
    const current = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (current < 0) return;
    event.preventDefault();
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    links[(current + step + links.length) % links.length].focus();
  }

  return (
    <Modal open={open} onClose={() => setOpen(false)} title={t("title")} description={t("subtitle")} variant="listing">
      <div className="listing-type-grid" onKeyDown={moveBetweenOptions}>
        {listingTypeOptions.map(({ type, href, icon: Icon }) => (
          <Link key={type} href={href} className="listing-type-option" onClick={() => setOpen(false)}>
            <Icon size={27} strokeWidth={1.75} aria-hidden="true" />
            <strong>{t(`${type}Title`)}</strong>
            <span>{t(`${type}Description`)}</span>
          </Link>
        ))}
      </div>
    </Modal>
  );
}
