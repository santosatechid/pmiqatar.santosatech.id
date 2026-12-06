import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { type ReactNode } from "react";

import { PanelShell } from "@/components/pmi/panelShell";
import { getStaffUser } from "@/services/pmi/guards";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const user = await getStaffUser(await headers());
  if (!user) redirect("/panitia/login");
  return <PanelShell user={user}>{children}</PanelShell>;
}
