import { createDashboardService } from "@/services/dashboard";
import { createServerHttpClient } from "@/services/server-http";
import SettingsClient from "./settings-client";
export const dynamic = "force-dynamic";
/**
 * Página de Configurações (Server Component).
 * Busca dados iniciais para exibir os limites atuais das KPIs.
 */
export default async function SettingsPage() {
  const svc = createDashboardService(await createServerHttpClient());
  let initialData = null;

  try {
    initialData = await svc.getDashboard();
  } catch (e) {
    console.error("Falha ao carregar dados iniciais no servidor:", e);
  }

  return <SettingsClient initialData={initialData} />;
}
