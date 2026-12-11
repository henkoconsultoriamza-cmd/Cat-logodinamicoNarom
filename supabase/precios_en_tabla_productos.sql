-- 2026-12-10 · Unificación de precios
-- Los precios pasan a vivir solo en catalog.products. La tabla catalog.prices queda sin uso
-- (renombrada a catalog._obsoleto_prices). Respaldos: catalog.products_respaldo_20261210
-- y catalog.prices_respaldo_20261210.

-- 1) Copia única de los precios vigentes a products (ya aplicada)
-- update catalog.products p set price = pr.price, sale_price = pr.sale_price, on_sale = pr.on_sale,
--        description = coalesce(pr.description, p.description), updated_at = now()
--   from catalog.prices pr where p.sku = pr.sku and p.brand = pr.brand;

-- 2) Función para actualizar precios por SKU + marca (la usa /api/prices)
create or replace function catalog.update_product_prices(rows jsonb)
returns jsonb
language sql
set search_path = ''
as $$
  with input as (
    select distinct on (sku, brand) sku, brand, price, sale_price, on_sale, description
    from (
      select trim(r->>'sku') as sku,
             trim(coalesce(r->>'brand', '')) as brand,
             (r->>'price')::numeric as price,
             nullif(r->>'sale_price', '')::numeric as sale_price,
             coalesce((r->>'on_sale')::boolean, false) as on_sale,
             nullif(r->>'description', '') as description,
             ord
      from jsonb_array_elements(rows) with ordinality as t(r, ord)
    ) x
    order by sku, brand, ord desc
  ),
  upd as (
    update catalog.products p
       set price = i.price, sale_price = i.sale_price, on_sale = i.on_sale,
           description = coalesce(i.description, p.description), updated_at = now()
      from input i
     where p.sku = i.sku and p.brand = i.brand and not p.is_deleted
    returning p.sku, p.brand
  )
  select jsonb_build_object(
    'updated', (select count(*) from upd),
    'not_found', (select coalesce(jsonb_agg(i.sku), '[]'::jsonb) from input i
                  where not exists (select 1 from upd u where u.sku = i.sku and u.brand = i.brand))
  );
$$;

revoke all on function catalog.update_product_prices(jsonb) from public, anon, authenticated;
grant execute on function catalog.update_product_prices(jsonb) to service_role;
