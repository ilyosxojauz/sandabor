"use client";

import { useState, type ReactNode, type SyntheticEvent } from "react";
import { createPortal } from "react-dom";

export function Tooltip({ label, children, compactOnly = false }: { label: string; children: ReactNode; compactOnly?: boolean }) {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  function show(event: SyntheticEvent<HTMLSpanElement>) {
    if (compactOnly && (window.innerWidth < 768 || (window.innerWidth >= 1200 && document.documentElement.dataset.sidebarCollapsed !== "true"))) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setPosition({ top: rect.top + rect.height / 2, left: rect.right + 12 });
  }

  return (
    <span className="tooltip-wrap" onMouseEnter={show} onMouseLeave={() => setPosition(null)} onFocus={show} onBlur={() => setPosition(null)}>
      {children}
      {position && createPortal(<span className="tooltip-content" role="tooltip" style={{ top: position.top, left: position.left }}>{label}</span>, document.body)}
    </span>
  );
}
