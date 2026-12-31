import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";

export const locales = ["uz", "ru"] as const;
export type AppLocale = (typeof locales)[number];

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const requested = cookieStore.get("sandabor-locale")?.value;
  const locale: AppLocale = requested === "ru" ? "ru" : "uz";

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
