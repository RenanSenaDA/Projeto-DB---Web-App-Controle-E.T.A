import { createDashboardService } from "@/services/dashboard";
import { createServerHttpClient } from "@/services/server-http";
import ReportsClient from "./reports-client";
export const dynamic = "force-dynamic";
/**
 * Página de Relatórios (Server Component).
 * Busca dados iniciais para popular o seletor de KPIs.
 */
export default async function ReportsPage() {
  const svc = createDashboardService(await createServerHttpClient());
  let initialData = null;

  try {
    initialData = await svc.getDashboard();
  } catch (e) {
    console.error("Falha ao carregar dados iniciais no servidor:", e);
  }

  return <ReportsClient initialData={initialData} />;
}
