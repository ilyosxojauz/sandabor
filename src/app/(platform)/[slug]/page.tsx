import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { legacyRedirects, pageBySlug } from "@/config/navigation";
import { PageHeading } from "@/components/shared/PageHeading";
import { Discovery } from "@/features/discovery/Discovery";
import { categoryIndex, subcategoryTerm } from '@/features/discovery/categories';
export const dynamic = 'force-dynamic';

export default async function SectionPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ category?: string; subcategory?: string }> }) {
  const { slug } = await params;
  if (legacyRedirects[slug]) redirect(legacyRedirects[slug]);
  const key = pageBySlug[slug];
  if (!key) notFound();
  const discoveryTabs: Record<string, string> = { barter: 'Barter', kerak: 'Kerak', ijara: 'Ijara', nearby: 'Yaqin atrofda' };
  if (discoveryTabs[slug]) return <Discovery key={slug} initialTab={discoveryTabs[slug]} />;
  if (slug === 'favorites') return <Discovery favoritesOnly />;
  if (slug === "categories") { const query=await searchParams; const category=categoryIndex(query.category); const subcategory=subcategoryTerm(category,query.subcategory); return <Discovery key={category+":"+subcategory} categoryPage initialCategory={category} initialSubcategory={subcategory} />; }

  const t = await getTranslations("nav");
  return <PageHeading>{t(key)}</PageHeading>;
}
