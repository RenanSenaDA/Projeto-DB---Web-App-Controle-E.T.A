import { createDashboardService } from "@/services/dashboard";
import { createServerHttpClient } from "@/services/server-http";
import TimeSeriesClient from "./time-series-client";
export const dynamic = "force-dynamic";
/**
 * Página de Séries Temporais (Server Component).
 * Realiza o fetch inicial dos dados estruturais (estações/KPIs) no servidor.
 */
export default async function TimeSeriesPage() {
  const svc = createDashboardService(await createServerHttpClient());
  let initialData = null;

  try {
    initialData = await svc.getDashboard();
  } catch (e) {
    console.error("Falha ao carregar dados iniciais no servidor:", e);
  }

  return <TimeSeriesClient initialData={initialData} />;
}
