import Link from "next/link";
import { routes } from "@/config/navigation";
import { BrandMark } from "./BrandMark";

export function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link href={routes.home} className="brand" aria-label="SandaBor, bosh sahifa" onClick={onNavigate}>
      <BrandMark className="brand-mark" />
      <span className="brand-copy">
        <span className="brand-name"><span>Sanda</span><span>Bor</span></span>
        <span className="brand-slogan">Sanda bor, manga kerak.</span>
      </span>
    </Link>
  );
}
