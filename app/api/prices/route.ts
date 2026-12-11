import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "../_auth";
import { catalogDb, hasDbConfig, withRetry } from "../_db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Los precios viven en catalog.products (una sola tabla). Esta ruta lee y escribe ahí.

// GET — público, un precio por SKU + marca
export async function GET() {
  if (!hasDbConfig()) return NextResponse.json({ error: "Falta configurar Supabase" }, { status: 503 });
  const sb = catalogDb();
  const { data, error } = await withRetry(() =>
    sb.from("products").select("sku, brand, price, sale_price, on_sale, description").eq("is_deleted", false).limit(10000)
  );
  if (error) {
    console.error("prices GET error:", error.code, error.message);
    return NextResponse.json({ error: "No se pudieron leer los precios" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const seen = new Map<string, any>();
  for (const r of data ?? []) {
    const k = `${r.sku}||${r.brand}`;
    if (!seen.has(k)) seen.set(k, r);
  }
  const resp = NextResponse.json(Array.from(seen.values()));
  resp.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  return resp;
}

// POST — admin only. Cambia el precio de todos los productos con ese SKU + marca.
// Body: { rows: Array<{ sku, brand, price, sale_price?, on_sale?, description? }> }
export async function POST(req: NextRequest) {
  const authErr = await requireAdmin(req);
  if (authErr) return NextResponse.json({ error: authErr.error }, { status: authErr.status });

  const { rows } = await req.json();
  if (!Array.isArray(rows) || rows.length === 0)
    return NextResponse.json({ error: "Sin datos" }, { status: 400 });

  for (const r of rows) {
    const sku = String(r.sku ?? "").trim();
    const price = Number(r.price);
    const salePrice = r.sale_price != null ? Number(r.sale_price) : null;
    if (!sku || sku.length > 100) return NextResponse.json({ error: `SKU vacío o demasiado largo: "${sku}"` }, { status: 400 });
    if (!price || price <= 0) return NextResponse.json({ error: `Precio debe ser mayor a 0 (SKU: ${sku})` }, { status: 400 });
    if (salePrice !== null && salePrice <= 0) return NextResponse.json({ error: `Precio con descuento debe ser mayor a 0 (SKU: ${sku})` }, { status: 400 });
  }

  const payload = rows.map((r: any) => ({
    sku:         String(r.sku).trim(),
    brand:       String(r.brand ?? "").trim(),
    price:       Number(r.price),
    sale_price:  r.sale_price != null ? Number(r.sale_price) : null,
    on_sale:     Boolean(r.on_sale),
    description: r.description ?? null,
  }));

  const sb = catalogDb();
  let updated = 0;
  const notFound: string[] = [];
  // Lotes de 1000 para no mandar un cuerpo gigante
  for (let i = 0; i < payload.length; i += 1000) {
    const { data, error } = await withRetry(() => sb.rpc("update_product_prices", { rows: payload.slice(i, i + 1000) }));
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    updated += Number((data as any)?.updated ?? 0);
    notFound.push(...(((data as any)?.not_found ?? []) as string[]));
  }
  return NextResponse.json({ ok: true, updated, notFound });
}
