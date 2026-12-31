import Link from "next/link";
import { routes } from "@/config/navigation";

export default function NotFound() {
  return (
    <main className="not-found">
      <h1>Sahifa topilmadi</h1>
      <Link href={routes.home}>Bosh sahifaga qaytish</Link>
    </main>
  );
}
