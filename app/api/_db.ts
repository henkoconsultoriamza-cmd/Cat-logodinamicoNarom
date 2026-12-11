import { createClient } from "@supabase/supabase-js";

const url        = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export function hasDbConfig() {
  return Boolean(url && serviceKey);
}

// Cliente del schema "catalog" con la clave de servicio (solo en el servidor)
export function catalogDb() {
  return createClient(url, serviceKey, {
    db: { schema: "catalog" },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Supabase a veces rechaza la primera consulta con un 401 (PGRST303) y la siguiente anda.
// Reintenta hasta 3 veces antes de dar el error por bueno.
export async function withRetry<T extends { error: any }>(run: () => PromiseLike<T>, tries = 3): Promise<T> {
  let last!: T;
  for (let i = 0; i < tries; i++) {
    last = await run();
    if (!last.error) return last;
    console.warn(`Supabase intento ${i + 1}/${tries} falló:`, last.error?.code, last.error?.message);
    if (i < tries - 1) await new Promise(r => setTimeout(r, 300 * (i + 1)));
  }
  return last;
}
