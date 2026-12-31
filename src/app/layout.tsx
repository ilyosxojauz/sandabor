import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { getLocale, getMessages } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope" });

export const metadata: Metadata = {
  applicationName: "SandaBor",
  title: { default: "SandaBor", template: "%s | SandaBor" },
  description: "Sanda bor, manga kerak. O‘zbekistonda buyumlarni almashtirish, ijaraga berish va kerakli buyumni topish platformasi.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()]);

  return (
    <html lang={locale} className={manrope.variable} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{document.documentElement.dataset.theme=localStorage.getItem('sandabor-theme')||'system';document.documentElement.dataset.sidebarCollapsed=localStorage.getItem('sandabor-sidebar-collapsed')==='true'?'true':'false'}catch(e){document.documentElement.dataset.sidebarCollapsed='false'}`,
          }}
        />
      </head>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
