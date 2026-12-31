import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  icon: ReactNode;
  active?: boolean;
};

export function IconButton({ label, icon, active = false, className = "", ...props }: Props) {
  return (
    <button
      type="button"
      className={`icon-button ${active ? "icon-button--active" : ""} ${className}`}
      aria-label={label}
      title={label}
      {...props}
    >
      {icon}
    </button>
  );
}
