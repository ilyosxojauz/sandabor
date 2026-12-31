import { UserRound } from "lucide-react";
import Image from "next/image";

export function Avatar({ src, alt = "", size = "md" }: { src?: string; alt?: string; size?: "sm" | "md" }) {
  return (
    <span className={`avatar avatar--${size}`}>
      {src ? <Image src={src} alt={alt} width={size === "sm" ? 34 : 38} height={size === "sm" ? 34 : 38} unoptimized /> : <UserRound size={size === "sm" ? 18 : 20} strokeWidth={1.8} aria-hidden="true" />}
    </span>
  );
}
