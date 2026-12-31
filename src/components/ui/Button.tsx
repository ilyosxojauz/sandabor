import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "sm";
  icon?: ReactNode;
};

export function Button({ variant = "primary", size = "md", icon, className = "", children, ...props }: Props) {
  return (
    <button className={`ui-button ui-button--${variant} ui-button--${size} ${className}`} {...props}>
      {icon}
      {children}
    </button>
  );
}
