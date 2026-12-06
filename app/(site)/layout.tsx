import { type ReactNode } from "react";

import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/pmi/siteChrome";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-white">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}
