"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useOverlayFocus } from "@/hooks/use-overlay-focus";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { IconButton } from "./IconButton";

export function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const mounted = useHasMounted();
  const reducedMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("common");
  useOverlayFocus(open, onClose, panelRef);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="drawer-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.22 }} onPointerDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
          <motion.aside ref={panelRef} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} className="drawer-panel" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: reducedMotion ? 0 : 0.25, ease: [0.2, 0.8, 0.2, 1] }}>
            <div className="drawer-close"><IconButton label={t("close")} icon={<X size={20} />} onClick={onClose} /></div>
            {children}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
