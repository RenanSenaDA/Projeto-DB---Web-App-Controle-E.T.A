import { cookies } from "next/headers";
import { defaultHttpClient, type HttpClient } from "@/services/http";

/**
 * Cliente HTTP para Server Components.
 * Repassa à API o token do usuário, lido do cookie `auth_token`, já que no
 * servidor não há localStorage.
 */
export async function createServerHttpClient(): Promise<HttpClient> {
  const store = await cookies();
  const token =
    store.get("auth_token")?.value ?? store.get("__Secure-auth_token")?.value;

  return {
    fetch(path, options = {}) {
      const headers = new Headers(options.headers || {});
      if (token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return defaultHttpClient.fetch(path, { ...options, headers });
    },
  };
}
