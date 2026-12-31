"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useOverlayFocus } from "@/hooks/use-overlay-focus";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { IconButton } from "./IconButton";

export function Modal({ open, onClose, title, description, variant = "default", children }: { open: boolean; onClose: () => void; title: string; description?: string; variant?: "default" | "listing"; children: ReactNode }) {
  const mounted = useHasMounted();
  const reducedMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const t = useTranslations("common");
  useOverlayFocus(open, onClose, panelRef);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className={`overlay overlay--${variant}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.18 }} onPointerDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
          <motion.div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} tabIndex={-1} className={`modal-panel modal-panel--${variant}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: reducedMotion ? 0 : 0.18 }}>
            <div className="overlay-header"><div className="overlay-heading"><h2 id={titleId}>{title}</h2>{description && <p id={descriptionId}>{description}</p>}</div><IconButton label={t("close")} icon={<X size={20} />} onClick={onClose} /></div>
            <div className="overlay-body">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
