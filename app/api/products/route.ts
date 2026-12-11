import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAdmin } from "../_auth";
import { catalogDb, hasDbConfig, withRetry } from "../_db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const url        = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function mapRow(p: any) {
  return {
    id:          p.id,
    sku:         p.sku,
    name:        p.name,
    brand:       String(p.brand ?? "").trim(),
    category:    String(p.category ?? "").trim(),
    description: p.description ?? "",
    image:       p.image ?? "",
    imageColor:  p.image_color ?? "",
    imageIcon:   p.image_icon ?? "",
    tag:         p.tag ?? undefined,
    price:       Number(p.price) || 0,
    priceRetail: p.price_retail ? Number(p.price_retail) : undefined,
    salePrice:   p.sale_price   ? Number(p.sale_price)   : undefined,
    onSale:      Boolean(p.on_sale),
    minQty:      Number(p.min_qty)  || 1,
    stock:       Number(p.stock)    ?? 100,
    specs:       p.specs    ?? undefined,
    variants:    p.variants ?? undefined,
  };
}

// GET — público. Los precios viven en la misma tabla de productos (una sola fuente).
// Si Supabase falla después de reintentar, devuelve 503: nunca una lista vacía ni datos a medias.
export async function GET() {
  if (!hasDbConfig()) return NextResponse.json({ error: "Falta configurar Supabase" }, { status: 503 });
  try {
    const sb = catalogDb();
    const { data, error } = await withRetry(() =>
      sb.from("products").select("*").eq("is_deleted", false).order("brand").order("name").limit(10000)
    );
    if (error) {
      console.error("products GET error:", error.code, error.message);
      return NextResponse.json({ error: "No se pudieron leer los productos" }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
    const resp = NextResponse.json((data ?? []).map(mapRow));
    resp.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
    return resp;
  } catch (e: any) {
    console.error("products GET exception:", e?.message);
    return NextResponse.json({ error: "No se pudieron leer los productos" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

// POST — admin, upsert un batch de productos
export async function POST(req: NextRequest) {
  const authErr = await requireAdmin(req);
  if (authErr) return NextResponse.json({ error: authErr.error }, { status: authErr.status });

  const body = await req.json();
  const items: any[] = body.products ?? (Array.isArray(body) ? body : []);
  // preserveOnSale: true cuando viene de una importación masiva — nunca pisar el flag de oferta
  const preserveOnSale: boolean = body.preserveOnSale === true;
  if (!items.length) return NextResponse.json({ error: "Sin datos" }, { status: 400 });

  const sb = createClient(url, serviceKey, { db: { schema: "catalog" } });
  const now = new Date().toISOString();

  const payload = items.map((p: any) => {
    const row: Record<string, any> = {
      id:          String(p.id),
      sku:         String(p.sku  ?? "").trim(),
      name:        String(p.name ?? ""),
      brand:       String(p.brand ?? ""),
      category:    String(p.category ?? ""),
      description: String(p.description ?? ""),
      image:       String(p.image ?? ""),
      image_color: String(p.imageColor ?? ""),
      image_icon:  String(p.imageIcon ?? ""),
      tag:         p.tag ?? null,
      price:       Number(p.price) || 0,
      price_retail:p.priceRetail ? Number(p.priceRetail) : null,
      sale_price:  p.salePrice   ? Number(p.salePrice)   : null,
      min_qty:     Number(p.minQty) || 1,
      stock:       p.stock != null ? Number(p.stock) : 100,
      specs:       p.specs    ?? null,
      variants:    p.variants ?? null,
      is_deleted:  false,
      updated_at:  now,
    };
    // Solo incluir on_sale cuando no es una importación masiva (preserveOnSale=false)
    if (!preserveOnSale) row.on_sale = Boolean(p.onSale);
    return row;
  });

  // Upsert en lotes de 500
  for (let i = 0; i < payload.length; i += 500) {
    const { error } = await withRetry(() => sb.from("products").upsert(payload.slice(i, i + 500), { onConflict: "id" }));
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, upserted: payload.length });
}

// Campos editables desde el admin → columnas de la tabla
const PATCH_FIELDS: Record<string, string> = {
  name: "name", sku: "sku", brand: "brand", category: "category", description: "description",
  image: "image", imageColor: "image_color", imageIcon: "image_icon", tag: "tag",
  price: "price", priceRetail: "price_retail", salePrice: "sale_price", onSale: "on_sale",
  minQty: "min_qty", stock: "stock", specs: "specs", variants: "variants",
};
const NUMERIC = new Set(["price", "price_retail", "sale_price", "min_qty", "stock"]);

// PATCH — admin, cambia solo los campos enviados de un producto (no pisa el resto, por ejemplo el precio)
// Body: { id, changes: { name?: ..., price?: ..., ... } }
export async function PATCH(req: NextRequest) {
  const authErr = await requireAdmin(req);
  if (authErr) return NextResponse.json({ error: authErr.error }, { status: authErr.status });

  const { id, changes } = await req.json();
  if (!id || !changes || typeof changes !== "object") return NextResponse.json({ error: "Sin datos" }, { status: 400 });

  const update: Record<string, any> = {};
  for (const [k, v] of Object.entries(changes)) {
    const col = PATCH_FIELDS[k];
    if (!col) continue;
    if (NUMERIC.has(col)) update[col] = v === "" || v == null ? (col === "price" ? 0 : null) : Number(v);
    else if (col === "on_sale") update[col] = Boolean(v);
    else update[col] = v ?? null;
  }
  if (!Object.keys(update).length) return NextResponse.json({ error: "Nada para cambiar" }, { status: 400 });
  update.updated_at = new Date().toISOString();

  const sb = catalogDb();
  const { error } = await withRetry(() => sb.from("products").update(update).eq("id", String(id)));
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

// DELETE — admin, elimina un producto por id
export async function DELETE(req: NextRequest) {
  const authErr = await requireAdmin(req);
  if (authErr) return NextResponse.json({ error: authErr.error }, { status: authErr.status });

  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "Sin id" }, { status: 400 });

  const sb = createClient(url, serviceKey, { db: { schema: "catalog" } });
  const { error } = await withRetry(() => sb.from("products").update({ is_deleted: true, updated_at: new Date().toISOString() }).eq("id", id));
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
