import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  ...(process.env.SANDABOR_ISOLATED_CHECK === '1' ? { distDir: '.local-postgres/audit-next', experimental: { workerThreads: true, useTypeScriptCli: false } } : {}),
  async headers(){return [{source:'/reset-password',headers:[{key:'Referrer-Policy',value:'no-referrer'},{key:'Cache-Control',value:'no-store'}]}];},
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
export default withNextIntl(nextConfig);
