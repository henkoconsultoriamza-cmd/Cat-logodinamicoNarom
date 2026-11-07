"use client";

import { CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import {
  APP_SETTINGS_KEY, AppSettings, BRANDS, CART_KEY, CATEGORIES,
  DEFAULT_APP_SETTINGS, Product, Variant,
} from "./catalog-data";
import { supabase } from "./lib/supabase";

type CartItem = {
  productId: string;
  variantSku?: string;
  variantLabel?: string;
  name: string;
  brand: string;
  unitPrice: number;
  cdPrice?: number;
  quantity: number;
  image: string;
  imageColor: string;
  imageIcon: string;
};

// ─── Icons ────────────────────────────────────────────────────────────────────
function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (name === "search") return <svg {...p}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>;
  if (name === "cart") return <svg {...p}><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>;
  if (name === "close") return <svg {...p}><path d="m6 6 12 12M18 6 6 18"/></svg>;
  if (name === "plus") return <svg {...p}><path d="M12 5v14M5 12h14"/></svg>;
  if (name === "minus") return <svg {...p}><path d="M5 12h14"/></svg>;
  if (name === "trash") return <svg {...p}><polyline points="3 6 5 6 21 6"/><path d="m19 6-.867 12.142A2 2 0 0 1 16.138 20H7.862a2 2 0 0 1-1.995-1.858L5 6m5 0V4h4v2"/></svg>;
  if (name === "whatsapp") return <svg {...p} stroke="none" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0 0 20.885 3.488"/></svg>;
  if (name === "settings") return <svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>;
  if (name === "check") return <svg {...p}><polyline points="20 6 9 17 4 12"/></svg>;
  if (name === "filter") return <svg {...p}><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
  return null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmt(value: number, currency: AppSettings["currency"]) {
  if (currency === "ARS") return `$ ${value.toLocaleString("es-AR", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  if (currency === "BRL") return `R$ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  return `US$ ${value.toLocaleString("es-AR", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

// ─── Product image ─────────────────────────────────────────────────────────────
function ProductImg({ product, size = 80, radius = 10 }: { product: Product | { image: string; imageColor: string; imageIcon: string }; size?: number; radius?: number }) {
  const [err, setErr] = useState(false);
  if (product.image && !err) {
    return (
      <img
        src={product.image}
        alt=""
        width={size}
        height={size}
        onError={() => setErr(true)}
        style={{ width: size, height: size, borderRadius: radius, objectFit: "contain", flexShrink: 0 }}
      />
    );
  }
  return (
    <div style={{ width: size, height: size, borderRadius: radius, background: product.imageColor, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.4, flexShrink: 0 }}>
      {product.imageIcon}
    </div>
  );
}

// ─── Card image (fills container, contain fit, fallback emoji) ────────────────
function CardImg({ product }: { product: Product }) {
  const [err, setErr] = useState(false);
  const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  if (product.image && !err) {
    return (
      <img
        src={product.image}
        alt=""
        onError={() => setErr(true)}
        style={{ ...fill, objectFit: "contain", padding: 8, boxSizing: "border-box" }}
      />
    );
  }
  return (
    <div style={{ ...fill, background: product.imageColor, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60 }}>
      {product.imageIcon}
    </div>
  );
}

// ─── Tag ──────────────────────────────────────────────────────────────────────
function Tag({ label, accent }: { label: string; accent: string }) {
  const colors: Record<string, { bg: string; color: string }> = {
    "Nuevo":       { bg: "#052e16", color: "#4ade80" },
    "Oferta":      { bg: "#3b0000", color: "#f87171" },
    "Más vendido": { bg: "#1c1000", color: "#fbbf24" },
  };
  const s = colors[label] ?? { bg: accent + "25", color: accent };
  return <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: s.bg, color: s.color, letterSpacing: ".3px", whiteSpace: "nowrap" as const }}>{label}</span>;
}

// ─── Toggle ───────────────────────────────────────────────────────────────────
function Toggle({ on, onChange, accent }: { on: boolean; onChange: () => void; accent: string }) {
  return (
    <button onClick={onChange} style={{ width: 40, height: 22, borderRadius: 11, background: on ? accent : "var(--border2)", position: "relative", transition: "background .2s", flexShrink: 0 }}>
      <span style={{ position: "absolute", top: 2, left: on ? 20 : 2, width: 18, height: 18, borderRadius: 9, background: "#fff", transition: "left .2s", boxShadow: "0 1px 3px rgba(0,0,0,.4)" }} />
    </button>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Catalog() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsReady, setProductsReady] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Banner slides — must be here (before early return) to satisfy Rules of Hooks
  const DEFAULT_SLIDES_CATALOG = [
    { badge: "DESTACADO", brand: "MOTA", title: "Herramientas manuales profesionales", sub: "Juegos de llaves, alicates y destornilladores al precio de distribuidor.", img: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=1400&q=80", color: "#F5C800" },
    { badge: "OFERTA", brand: "INGCO", title: "Máquinas y herramientas eléctricas", sub: "Amoladoras, taladros, sierras y lijadoras. Potencia profesional para cada obra.", img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=1400&q=80", color: "#F5A800" },
    { badge: "NUEVO", brand: "SANIPLAST", title: "Cañerías PP-R y termofusión", sub: "La línea que instalan los mejores plomeros. Agua fría y caliente, garantía total.", img: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1400&q=80", color: "#2d8a4e" },
  ];
  const [SLIDES, setSlidesState] = useState(DEFAULT_SLIDES_CATALOG);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("narom_banner_slides_v1");
      if (saved) setSlidesState(JSON.parse(saved));
    } catch {}
  }, []);

  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [activeBrands, setActiveBrands] = useState<string[]>([]);
  const [onlySale, setOnlySale] = useState(false);

  const [selected, setSelected] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [detailQty, setDetailQty] = useState(1);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [ingcoCodeMap, setIngcoCodeMap] = useState<Record<string, string>>({});  // sku → numeric code

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);


  const [user, setUser] = useState<{ id: string; email: string; name: string } | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginTab, setLoginTab] = useState<"login" | "register">("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [regName, setRegName] = useState("");
  const [regBusiness, setRegBusiness] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regAddress, setRegAddress] = useState("");
  const [regMsg, setRegMsg] = useState("");
  const [orderSending, setOrderSending] = useState(false);
  const pendingOrderRef = useRef(false);
  const PAGE_SIZE = 48;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [slide, setSlide] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const accent = settings.accentColor;

  useEffect(() => {
    // Cargar settings desde Supabase, con fallback a localStorage
    fetch("/api/settings")
      .then(r => r.ok ? r.json() : null)
      .then(remote => {
        if (remote && Object.keys(remote).length > 0) {
          setSettings(s => ({ ...s, ...remote }));
        } else {
          const s = localStorage.getItem(APP_SETTINGS_KEY);
          if (s) { try { setSettings({ ...DEFAULT_APP_SETTINGS, ...JSON.parse(s) }); } catch {} }
        }
      })
      .catch(() => {
        const s = localStorage.getItem(APP_SETTINGS_KEY);
        if (s) { try { setSettings({ ...DEFAULT_APP_SETTINGS, ...JSON.parse(s) }); } catch {} }
      });

    // Cargar productos desde Supabase (via API). Si falla, queda lo que está en pantalla y se reintenta
    let retry: ReturnType<typeof setTimeout> | undefined;
    async function loadProducts() {
      let base: Product[] = [];
      try {
        const res = await fetch("/api/products?t=" + Date.now(), { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        base = Array.isArray(data) ? data.filter((p: any) => p != null && p.id != null) : [];
      } catch {}
      if (base.length === 0) {
        retry = setTimeout(loadProducts, 5000);
        return;
      }

      // Aplicar imágenes de secciones INGCO si están disponibles
      try {
        const sectMap = await fetch('/products/ingco_sections/sections_map.json').then(r => r.json());
        const codeMap: Record<string, string> = sectMap.sku_to_code || {};
        const imgMap: Record<string, string> = sectMap.code_to_image || {};
        setIngcoCodeMap(codeMap);
        base = base.map((x: any) => {
          if (x.brand === 'INGCO') {
            const newImg = imgMap[x.sku];
            if (newImg) return { ...x, image: newImg };
          }
          return x;
        });
      } catch {}

      // Productos con imagen primero, luego por marca y nombre
      base.sort((a: any, b: any) => {
        const aHasImg = a.image ? 1 : 0;
        const bHasImg = b.image ? 1 : 0;
        if (bHasImg !== aHasImg) return bHasImg - aHasImg;
        if (a.brand < b.brand) return -1;
        if (a.brand > b.brand) return 1;
        return a.name.localeCompare(b.name);
      });
      setProducts(base);
      setProductsReady(true);
    }

    loadProducts();
    const interval = setInterval(loadProducts, 5 * 60 * 1000);
    const c = localStorage.getItem(CART_KEY);
    if (c) { try { setCart(JSON.parse(c)); } catch { localStorage.removeItem(CART_KEY); } }
    setHydrated(true);
    return () => { clearInterval(interval); clearTimeout(retry); };
  }, []);

  useEffect(() => { if (hydrated) localStorage.setItem(CART_KEY, JSON.stringify(cart)); }, [cart, hydrated]);

  // Abrir producto desde URL ?producto=SKU
  useEffect(() => {
    if (!hydrated || products.length === 0) return;
    const sku = new URLSearchParams(window.location.search).get("producto");
    if (!sku) return;
    const p = products.find(x => x?.sku === sku);
    if (p) { setSelected(p); setSelectedVariant(p.variants?.[0] ?? null); setDetailQty(p.minQty); }
  }, [hydrated, products]);

  useEffect(() => {
    const t = setInterval(() => setSlide(s => (s + 1) % 3), 4500);
    return () => clearInterval(t);
  }, []);

  // Restaurar sesión Supabase al cargar
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      if (u && (u.app_metadata?.confirmed || u.app_metadata?.is_admin)) {
        setUser({ id: u.id, email: u.email ?? "", name: u.user_metadata?.name ?? u.email ?? "" });
      } else if (u) {
        supabase.auth.signOut();
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_ev, session) => {
      const u = session?.user;
      if (!u) { setUser(null); return; }
      if (u.app_metadata?.confirmed || u.app_metadata?.is_admin) {
        setUser({ id: u.id, email: u.email ?? "", name: u.user_metadata?.name ?? u.email ?? "" });
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  function openProduct(p: Product) {
    setSelected(p);
    setSelectedVariant(p.variants?.[0] ?? null);
    setDetailQty(p.minQty);
    const url = new URL(window.location.href);
    url.searchParams.set("producto", p.sku);
    window.history.pushState({}, "", url.toString());
  }

  function closeProduct() {
    setSelected(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("producto");
    window.history.pushState({}, "", url.toString());
  }

  function effectivePrice(p: Product, v?: Variant | null) {
    if (v) return v.price;
    if (p.salePrice) return p.salePrice;
    return p.price;
  }

  function addToCart(p: Product, qty: number, variant?: Variant | null) {
    const unitPrice = p.price;
    const cdPrice = p.salePrice ?? undefined;
    setCart(prev => {
      const key = variant?.sku ?? p.id;
      const existing = prev.find(i => (i.variantSku ?? i.productId) === key);
      if (existing) return prev.map(i => (i.variantSku ?? i.productId) === key ? { ...i, quantity: i.quantity + qty } : i);
      return [...prev, { productId: p.id, variantSku: variant?.sku, variantLabel: variant?.label, name: p.name, brand: p.brand, unitPrice, cdPrice, quantity: qty, image: p.image, imageColor: p.imageColor, imageIcon: p.imageIcon }];
    });
    closeProduct();
  }

  function updateQty(key: string, delta: number) {
    setCart(prev => prev.map(i => (i.variantSku ?? i.productId) !== key ? i : i.quantity + delta < 1 ? i : { ...i, quantity: i.quantity + delta }));
  }

  function removeFromCart(key: string) {
    setCart(prev => prev.filter(i => (i.variantSku ?? i.productId) !== key));
  }

  const cartTotal = cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const cartTotalCD = cart.reduce((s, i) => s + (i.cdPrice ?? i.unitPrice) * i.quantity, 0);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  function buildWhatsAppMsg() {
    const lines = cart.map(i => `• ${i.quantity}× ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""} — ${fmt(i.unitPrice, settings.currency)} c/u`).join("\n");
    return `Hola! Quiero hacer un pedido mayorista:\n\n${lines}\n\nTotal estimado: ${fmt(cartTotal, settings.currency)}\n\n¿Podés confirmarme disponibilidad?`;
  }

  async function handleSendOrderWithUser(_u: { id: string; email: string; name: string }, token: string) {
    if (!cart.length) return;
    setOrderSending(true);
    try {
      const items = cart.map(i => ({ productId: i.productId, name: i.name, brand: i.brand, sku: i.variantSku ?? i.productId, unitPrice: i.unitPrice, quantity: i.quantity }));
      const res = await fetch("/api/save-order", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ items, total: cartTotal }),
      });
      const json = await res.json();
      if (!res.ok) {
        alert("Error al guardar el pedido: " + (json.error ?? res.status));
        setOrderSending(false);
        return;
      }
    } catch (e) {
      alert("Error de conexión al guardar el pedido: " + e);
      setOrderSending(false);
      return;
    }
    const safeNumber = "5492613020015";
    window.open(`https://wa.me/${safeNumber}?text=${encodeURIComponent(buildWhatsAppMsg())}`, "_blank");
    setCart([]);
    setCartOpen(false);
    setOrderSending(false);
  }

  async function handleSendOrder() {
    if (!cart.length) return;
    if (!user) { setLoginOpen(true); return; }
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token ?? "";
    await handleSendOrderWithUser(user, token);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPass });
    setLoginLoading(false);
    if (error) { setLoginError("Email o contraseña incorrectos"); return; }
    // Verificar que el admin haya confirmado la cuenta
    if (!data.user?.app_metadata?.confirmed && !data.user?.app_metadata?.is_admin) {
      await supabase.auth.signOut();
      setLoginError("Tu cuenta está pendiente de aprobación. Contactá a Narom Group para activarla.");
      return;
    }
    setLoginOpen(false);
    setLoginEmail(""); setLoginPass("");
    pendingOrderRef.current = true;
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setRegMsg("");
    if (!regName || !regBusiness || !regPhone || !loginEmail || !loginPass) {
      setRegMsg("Completá todos los campos");
      return;
    }
    if (loginPass.length < 6) { setRegMsg("La contraseña debe tener al menos 6 caracteres"); return; }
    setLoginLoading(true);
    const { error } = await supabase.auth.signUp({
      email: loginEmail,
      password: loginPass,
      options: {
        data: { name: regName, business: regBusiness, phone: regPhone, address: regAddress },
      },
    });
    setLoginLoading(false);
    if (error) { setRegMsg("Error: " + error.message); return; }
    setRegMsg("✓ Cuenta creada. Ya podés iniciar sesión.");
    setLoginTab("login");
    setRegName(""); setRegBusiness(""); setRegPhone(""); setRegAddress("");
  }

  const BRAND_GROUPS: Record<string, string[]> = {
    "MOTA": ["MOTA", "ArtMota", "LubriMota", "MembraMota", "GasMota"],
  };
  const VISIBLE_BRANDS = useMemo(() => {
    const brandsInProducts = new Set(products.map(p => p.brand).filter(b => b && b.trim() !== ""));
    const subBrands = new Set(Object.values(BRAND_GROUPS).flat());
    const parentBrands = new Set(Object.keys(BRAND_GROUPS));
    return [...brandsInProducts]
      .filter(b => !subBrands.has(b) || parentBrands.has(b))
      .sort();
  }, [products]);

  function expandBrands(selected: string[]): string[] {
    const expanded = new Set<string>();
    for (const b of selected) {
      expanded.add(b);
      for (const sub of (BRAND_GROUPS[b] ?? [])) expanded.add(sub);
    }
    return [...expanded];
  }

  useEffect(() => {
    if (user && pendingOrderRef.current) {
      pendingOrderRef.current = false;
      handleSendOrder();
    }
  }, [user]);

  useEffect(() => { setVisibleCount(PAGE_SIZE); setSelected(null); }, [query, activeCategory, activeBrands, onlySale]);

  const availableCategories = useMemo(() => {
    const cats = new Set(products.map(p => p.category).filter(c => c && c.trim() !== ""));
    return [...cats].sort();
  }, [products]);

  const filtered = useMemo(() => products.filter(p => {
    if (p == null) return false;
    if (activeCategory !== "Todos" && (p.category ?? "").trim().toLowerCase() !== activeCategory.trim().toLowerCase()) return false;
    if (activeBrands.length && !expandBrands(activeBrands).map(x => x.trim().toUpperCase()).includes((p.brand ?? "").trim().toUpperCase())) return false;
    if (onlySale && !p.onSale) return false;
    if (query) {
      const q = query.toLowerCase();
      if (!((p.name ?? "").toLowerCase().includes(q) || (p.sku ?? "").toLowerCase().includes(q) || (p.brand ?? "").toLowerCase().includes(q))) return false;
    }
    return true;
  }), [products, activeCategory, activeBrands, onlySale, query]);

  function toggleBrand(b: string) {
    setActiveCategory("Todos");
    setActiveBrands(prev => prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b]);
  }

  const currentPrice = selected ? effectivePrice(selected, selectedVariant) : 0;

  if (!hydrated) return null;

  // ── Brand logo map ────────────────────────────────────────────────────────
  const BRAND_LOGOS: Record<string, string> = {
    "MOTA": "/brands/mota.jpg",
    "ArtMota": "/brands/mota.jpg",
    "LubriMota": "/brands/mota.jpg",
    "GasMota": "/brands/mota.jpg",
    "MembraMota": "/brands/mota.jpg",
    "INGCO": "/brands/ingco.png",
    "SANIPLAST": "/brands/saniplast.png",
    "SIKA": "/brands/sika.png",
    "GAMA PINTURAS": "/brands/gama.png",
    "TELPLAST": "/brands/telplas.png",
    "SINTEPLAST": "/brands/sinteplast.jpg",
    "ALIAFOR": "/brands/Aliafor.jpg",
    "PENETRIT": "/brands/Penetrit.jpg",
    "REFRIWATER": "/brands/Refriwater.jpg",
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#02152C" }}>

      {/* ── Sidebar ────────────────────────────────────────────────────────── */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.6)", zIndex: 150 }} />
      )}

      <aside className={sidebarOpen ? "sidebar sidebar-open" : "sidebar"} style={{ width: 224, flexShrink: 0, background: "#02152C", borderRight: "1px solid rgba(255,255,255,.08)", padding: "0 0 24px", overflowY: "auto", position: "sticky", top: 0, height: "100vh", display: "flex", flexDirection: "column" }}>

        {/* Logo */}
        <div style={{ padding: "20px 16px 16px" }}>
          <a href="/" style={{ textDecoration: "none" }}>
            <img src="/narom-logo.svg" alt="Narom Group" style={{ height: 40, width: "auto" }} />
          </a>
          <div style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,.25)", letterSpacing: ".14em", textTransform: "uppercase" as const, marginTop: 6 }}>
            Catálogo distribuidores
          </div>
        </div>

        <div style={{ height: 1, background: "rgba(255,255,255,.08)", margin: "0 14px 14px" }} />

        {/* Buscador */}
        <div style={{ padding: "0 12px 14px", position: "relative" }}>
          <span style={{ position: "absolute", left: 22, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,.3)", pointerEvents: "none" }}>
            <Icon name="search" size={13} />
          </span>
          <input
            style={{ width: "100%", height: 36, borderRadius: 9, border: "1px solid rgba(255,255,255,.1)", padding: "0 12px 0 34px", fontSize: 13, background: "rgba(255,255,255,.07)", color: "#fff", outline: "none", fontFamily: "inherit", boxSizing: "border-box" as const }}
            placeholder="Buscar…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        {/* Nav — Marcas */}
        <div style={{ padding: "0 8px 4px", flex: 1, overflowY: "auto" }}>
          <div style={{ fontSize: 9, fontWeight: 800, color: "rgba(255,255,255,.25)", letterSpacing: ".14em", textTransform: "uppercase" as const, padding: "0 10px", marginBottom: 4 }}>Marcas</div>
          {VISIBLE_BRANDS.map(b => {
            const on = activeBrands.includes(b);
            return (
              <button key={b} onClick={() => { toggleBrand(b); setSidebarOpen(false); }} style={{
                display: "flex", alignItems: "center", gap: 8, width: "100%", height: 38, padding: "0 10px",
                borderRadius: 9, border: "none", borderLeft: on ? "3px solid #F4AA24" : "3px solid transparent",
                background: on ? "rgba(244,170,36,.1)" : "transparent",
                color: on ? "#F4AA24" : "rgba(255,255,255,.55)",
                fontSize: 12, fontWeight: on ? 700 : 500, cursor: "pointer", textAlign: "left" as const,
              }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: on ? "#F4AA24" : "rgba(255,255,255,.2)", flexShrink: 0 }} />
                <span style={{ flex: 1 }}>{b}</span>
                {on && <Icon name="check" size={11} />}
              </button>
            );
          })}

          <div style={{ height: 1, background: "rgba(255,255,255,.08)", margin: "12px 6px" }} />
          <div style={{ fontSize: 9, fontWeight: 800, color: "rgba(255,255,255,.25)", letterSpacing: ".14em", textTransform: "uppercase" as const, padding: "0 10px", marginBottom: 4 }}>Categorías</div>
          {["Todos", ...availableCategories].map(cat => {
            const on = activeCategory === cat;
            return (
              <button key={cat} onClick={() => { setActiveCategory(cat); setActiveBrands([]); setSidebarOpen(false); }} style={{
                display: "flex", alignItems: "center", gap: 8, width: "100%", height: 36, padding: "0 10px",
                borderRadius: 9, border: "none", borderLeft: on ? "3px solid #F4AA24" : "3px solid transparent",
                background: on ? "rgba(244,170,36,.1)" : "transparent",
                color: on ? "#F4AA24" : "rgba(255,255,255,.45)",
                fontSize: 12, fontWeight: on ? 700 : 400, cursor: "pointer", textAlign: "left" as const,
              }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: on ? "#F4AA24" : "rgba(255,255,255,.15)", flexShrink: 0 }} />
                <span style={{ flex: 1 }}>{cat === "Todos" ? cat : cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase()}</span>
              </button>
            );
          })}

          <div style={{ height: 1, background: "rgba(255,255,255,.08)", margin: "12px 6px" }} />
          <div style={{ fontSize: 9, fontWeight: 800, color: "rgba(255,255,255,.25)", letterSpacing: ".14em", textTransform: "uppercase" as const, padding: "0 10px", marginBottom: 4 }}>Filtros</div>
          {[{ key: "sale", label: "Solo en oferta", on: onlySale, toggle: () => { setOnlySale(o => !o); setSidebarOpen(false); } }].map(f => (
            <button key={f.key} onClick={f.toggle} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", height: 36, padding: "0 10px", borderRadius: 9, border: "none", borderLeft: f.on ? "3px solid #F4AA24" : "3px solid transparent", background: f.on ? "rgba(244,170,36,.1)" : "transparent", color: f.on ? "#F4AA24" : "rgba(255,255,255,.45)", fontSize: 12, fontWeight: f.on ? 700 : 400, cursor: "pointer", textAlign: "left" as const }}>
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: f.on ? "#F4AA24" : "rgba(255,255,255,.15)", flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{f.label}</span>
              {f.on && <Icon name="check" size={11} />}
            </button>
          ))}

          {(activeBrands.length > 0 || onlySale || activeCategory !== "Todos") && (
            <>
              <div style={{ height: 1, background: "rgba(255,255,255,.08)", margin: "12px 6px" }} />
              <button onClick={() => { setActiveCategory("Todos"); setActiveBrands([]); setOnlySale(false); }} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", height: 36, padding: "0 10px", borderRadius: 9, border: "none", background: "transparent", color: "#F4AA24", fontSize: 12, fontWeight: 600, cursor: "pointer", textAlign: "left" as const }}>
                <Icon name="close" size={12} />
                <span>Limpiar filtros</span>
              </button>
            </>
          )}
        </div>

        <div style={{ padding: "12px 16px 0", borderTop: "1px solid rgba(255,255,255,.08)", marginTop: 12 }}>
          {user ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,.4)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const, maxWidth: 130 }}>{user.name}</span>
              <button onClick={() => supabase.auth.signOut()} style={{ fontSize: 11, color: "rgba(255,255,255,.35)", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                Salir
              </button>
            </div>
          ) : (
            <button onClick={() => setLoginOpen(true)} style={{ fontSize: 11, color: "#F4AA24", fontWeight: 700, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
              Iniciá sesión
            </button>
          )}
        </div>

        {/* Henko footer */}
        <div style={{ padding: "16px 16px 8px", marginTop: "auto", textAlign: "center" }}>
          <a href="https://consultoriahenko.com" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
            <div style={{ fontSize: 9, color: "rgba(255,255,255,.25)", letterSpacing: ".06em", marginBottom: 2 }}>DESARROLLADO POR</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#EA8215" }}>Henko Consultoría</div>
          </a>
        </div>
      </aside>

      {/* ── Main content ─────────────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }} className="light-area">

        {/* Top bar */}
        <div style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "0 14px", height: 54, display: "flex", alignItems: "center", gap: 10, position: "sticky", top: 0, zIndex: 40 }}>
          {isMobile && (
            <button onClick={() => setSidebarOpen(o => !o)} style={{ width: 34, height: 34, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "#475569", background: "#f1f5f9", border: "1px solid #e2e8f0", cursor: "pointer", flexShrink: 0 }}>
              <Icon name="filter" />
            </button>
          )}
          {isMobile ? (
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, background: "#f1f5f9", borderRadius: 8, border: "1px solid #e2e8f0", padding: "0 10px", height: 34 }}>
              <Icon name="search" size={13} />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar…"
                style={{ background: "transparent", border: "none", outline: "none", fontSize: 13, color: "#0f172a", width: "100%", fontFamily: "inherit" }} />
            </div>
          ) : (
            <span style={{ fontSize: 13, color: "#94a3b8", flexShrink: 0 }}>
              {filtered.length} producto{filtered.length !== 1 ? "s" : ""}
              {activeCategory !== "Todos" && ` · ${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1).toLowerCase()}`}
            </span>
          )}
          <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
            {user && (
              <span style={{ width: 28, height: 28, borderRadius: "50%", background: accent + "22", color: accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, flexShrink: 0 }}>
                {user.name[0]?.toUpperCase()}
              </span>
            )}
            {user && (
              <button onClick={() => setCartOpen(o => !o)}
                style={{ height: 36, padding: "0 14px", borderRadius: 9, display: "flex", alignItems: "center", gap: 8, color: cartCount > 0 ? "#fff" : "#475569", background: cartCount > 0 ? accent : "#f1f5f9", border: `1px solid ${cartCount > 0 ? accent : "#e2e8f0"}`, fontWeight: 700, fontSize: 13, boxShadow: cartCount > 0 ? `0 4px 16px ${accent}40` : "none", flexShrink: 0 }}>
                <Icon name="cart" size={16} />
                {cartCount > 0 && <span>{cartCount}</span>}
              </button>
            )}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto" }}>

          {/* ── Banner slider ─────────────────────────────────────────────── */}
          <div className="hero-banner" style={{ position: "relative", height: isMobile ? 180 : 260, overflow: "hidden", background: "#02152C" }}>
            {SLIDES.map((s, i) => (
              <div key={i} style={{ position: "absolute", inset: 0, transition: "opacity .7s ease", opacity: i === slide ? 1 : 0, pointerEvents: i === slide ? "auto" : "none" }}>
                <img src={s.img} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, rgba(2,21,44,.93) 0%, rgba(2,21,44,.65) 55%, rgba(2,21,44,.1) 100%)" }} />
                <div className="hero-content" style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", padding: isMobile ? "0 18px" : "0 48px" }}>
                  <span style={{ display: "inline-block", fontSize: 10, fontWeight: 800, color: "#02152C", background: s.color, padding: "3px 10px", borderRadius: 20, marginBottom: 8, width: "fit-content" }}>{s.badge}</span>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#F4AA24", letterSpacing: ".18em", textTransform: "uppercase" as const, marginBottom: 6 }}>{s.brand}</div>
                  <div className="hero-title" style={{ fontSize: isMobile ? 17 : "clamp(18px, 2.8vw, 36px)", fontWeight: 900, color: "#fff", lineHeight: 1.2, marginBottom: 8, maxWidth: 500 }}>{s.title}</div>
                  {!isMobile && <div className="hero-sub" style={{ fontSize: 13, color: "rgba(255,255,255,.6)", marginBottom: 16, maxWidth: 420 }}>{s.sub}</div>}
                  <button className="hero-btn" onClick={() => { setActiveBrands([s.brand]); setSidebarOpen(false); }} style={{ display: "inline-flex", alignItems: "center", gap: 6, height: isMobile ? 32 : 38, padding: isMobile ? "0 14px" : "0 20px", borderRadius: 20, background: "#F4AA24", color: "#02152C", fontWeight: 800, fontSize: isMobile ? 12 : 13, border: "none", cursor: "pointer", width: "fit-content", marginTop: isMobile ? 10 : 0 }}>
                    Ver productos
                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg>
                  </button>
                </div>
              </div>
            ))}
            {/* Arrows */}
            <button onClick={() => setSlide(s => (s - 1 + SLIDES.length) % SLIDES.length)}
              style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,.15)", border: "1px solid rgba(255,255,255,.2)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", backdropFilter: "blur(4px)", zIndex: 10 }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6"/></svg>
            </button>
            <button onClick={() => setSlide(s => (s + 1) % SLIDES.length)}
              style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,.15)", border: "1px solid rgba(255,255,255,.2)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", backdropFilter: "blur(4px)", zIndex: 10 }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6"/></svg>
            </button>
            {/* Dots */}
            <div style={{ position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 6 }}>
              {SLIDES.map((_, i) => (
                <button key={i} onClick={() => setSlide(i)} style={{ width: i === slide ? 20 : 6, height: 6, borderRadius: 3, background: i === slide ? "#F4AA24" : "rgba(255,255,255,.3)", border: "none", cursor: "pointer", transition: "all .3s ease", padding: 0 }} />
              ))}
            </div>
          </div>

          {/* ── Brand logo strip ──────────────────────────────────────────── */}
          <div className="brand-strip" style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "12px 20px", display: "flex", alignItems: "center", gap: 8, overflowX: "auto" }}>
            <button className="brand-pill" onClick={() => setActiveBrands([])} style={{ height: 40, padding: "0 16px", borderRadius: 999, border: `2px solid ${activeBrands.length === 0 ? "#02152C" : "#e2e8f0"}`, background: activeBrands.length === 0 ? "#02152C" : "#fff", color: activeBrands.length === 0 ? "#fff" : "#475569", fontSize: 12, fontWeight: 700, cursor: "pointer", flexShrink: 0, transition: "all .15s" }}>
              Todas
            </button>
            {VISIBLE_BRANDS.map(b => {
              const on = activeBrands.includes(b);
              const logo = BRAND_LOGOS[b];
              return (
                <button key={b} className="brand-pill" onClick={() => toggleBrand(b)} style={{ height: 48, padding: logo ? "6px 14px" : "0 16px", borderRadius: 999, border: `2px solid ${on ? "#02152C" : "#e2e8f0"}`, background: on ? "rgba(2,21,44,.06)" : "#fff", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, flexShrink: 0, transition: "all .15s", boxShadow: on ? "0 0 0 1px #02152C" : "none" }}>
                  {logo
                    ? <img src={logo} alt={b} style={{ height: 30, width: "auto", maxWidth: 90, objectFit: "contain" }} />
                    : <span style={{ fontSize: 12, fontWeight: 700, color: on ? "#02152C" : "#475569" }}>{b}</span>
                  }
                  {on && <Icon name="check" size={12} />}
                </button>
              );
            })}
          </div>

          {/* ── Products grid ─────────────────────────────────────────────── */}
          <main className="catalog-main" style={{ padding: "20px 20px 40px" }}>
            {!productsReady ? (
              <div style={{ textAlign: "center", padding: "80px 20px", color: "#94a3b8", fontSize: 15, fontWeight: 600 }}>Cargando productos…</div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "80px 20px", color: "#94a3b8" }}>
                <div style={{ fontSize: 48, marginBottom: 14 }}>🔩</div>
                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6, color: "#475569" }}>Sin resultados</div>
                <div style={{ fontSize: 13 }}>Probá cambiar los filtros o la búsqueda</div>
              </div>
            ) : (
              <div className="product-grid" style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(auto-fill, minmax(200px, 1fr))", gap: isMobile ? 8 : 12 }}>
                {filtered.slice(0, visibleCount).map(p => {
                  const cartQty = cart.filter(i => i.productId === p.id).reduce((s, i) => s + i.quantity, 0);
                  return (
                    <div key={p.id} onClick={() => openProduct(p)}
                      style={{ background: "#fff", borderRadius: 14, border: "1px solid #e2e8f0", overflow: "hidden", cursor: "pointer", display: "flex", flexDirection: "column", transition: "border-color .2s, box-shadow .2s, transform .2s" }}
                      onMouseEnter={e => { const el = e.currentTarget as HTMLDivElement; el.style.borderColor = "#02152C40"; el.style.boxShadow = "0 8px 24px rgba(2,21,44,.12)"; el.style.transform = "translateY(-2px)"; }}
                      onMouseLeave={e => { const el = e.currentTarget as HTMLDivElement; el.style.borderColor = "#e2e8f0"; el.style.boxShadow = "none"; el.style.transform = "none"; }}
                    >
                      <div style={{ height: 140, background: "#f8fafc", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                        <CardImg product={p} />
                        {p.tag && <div style={{ position: "absolute", top: 8, left: 8 }}><Tag label={p.tag} accent={accent} /></div>}
                      </div>
                      <div style={{ padding: "10px 12px", flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
                        <div style={{ fontSize: 9, fontWeight: 800, color: "#94a3b8", letterSpacing: ".12em", textTransform: "uppercase" as const }}>{p.brand}</div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a", lineHeight: 1.35 }}>{p.name}</div>
                        <div style={{ fontSize: 10, color: "#94a3b8", fontFamily: "monospace", marginTop: 1 }}>{ingcoCodeMap[p.sku] || p.sku}{p.minQty > 1 && <span style={{ marginLeft: 6, color: "#0369a1", fontFamily: "inherit" }}>Mín. {p.minQty} u.</span>}</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 8 }}>
                          {user ? (
                            <>
                              {p.salePrice ? (
                                <>
                                  <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                                    <span style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", letterSpacing: ".06em" }}>LISTA</span>
                                    <span style={{ fontSize: 13, fontWeight: 600, color: "#64748b", letterSpacing: "-0.02em" }}>{fmt(p.price, settings.currency)}</span>
                                  </div>
                                  <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                                    <span style={{ fontSize: 10, fontWeight: 700, color: "#0369a1", letterSpacing: ".06em" }}>C/D</span>
                                    <span style={{ fontSize: 17, fontWeight: 800, color: "#0f172a", letterSpacing: "-0.03em" }}>{fmt(p.salePrice, settings.currency)}</span>
                                  </div>
                                </>
                              ) : (
                                <span style={{ fontSize: 17, fontWeight: 800, color: "#0f172a", letterSpacing: "-0.03em" }}>{fmt(p.price, settings.currency)}</span>
                              )}
                            </>
                          ) : (
                            <button onClick={e => { e.stopPropagation(); e.preventDefault(); setLoginOpen(true); }} style={{ fontSize: 12, color: accent, fontWeight: 700, display: "flex", alignItems: "center", gap: 4, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                              🔒 Ver precio
                            </button>
                          )}
                        </div>
                      </div>
                      <div style={{ padding: "8px 12px 12px", display: "flex", alignItems: "center", justifyContent: "flex-end", borderTop: "1px solid #f1f5f9" }}>
                        {!user ? (
                          <button onClick={e => { e.stopPropagation(); e.preventDefault(); setLoginOpen(true); }}
                            style={{ height: 30, padding: "0 12px", borderRadius: 8, background: "#f1f5f9", color: "#64748b", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", gap: 5, border: "1px solid #e2e8f0" }}>
                            🔒 Iniciá sesión
                          </button>
                        ) : cartQty > 0 ? (
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <button onClick={e => { e.stopPropagation(); e.preventDefault(); updateQty(p.id, -p.minQty); }} style={{ width: 28, height: 28, borderRadius: 7, background: "#f1f5f9", color: "#475569", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #e2e8f0" }}>
                              <Icon name="minus" size={12} />
                            </button>
                            <span style={{ fontSize: 14, fontWeight: 800, minWidth: 26, textAlign: "center" as const, color: "#02152C" }}>{cartQty}</span>
                            <button onClick={e => { e.stopPropagation(); e.preventDefault(); addToCart(p, p.minQty); }} style={{ width: 28, height: 28, borderRadius: 7, background: accent, color: accent === "#F4AA24" ? "#02152C" : "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <Icon name="plus" size={12} />
                            </button>
                          </div>
                        ) : (
                          <button onClick={e => { e.stopPropagation(); e.preventDefault(); addToCart(p, p.minQty); }}
                            style={{ height: 30, padding: "0 12px", borderRadius: 8, background: "#02152C", color: "#F4AA24", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", gap: 5 }}>
                            <Icon name="plus" size={12} />
                            Agregar
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {filtered.length > 0 && visibleCount < filtered.length && (
              <div style={{ textAlign: "center", padding: "28px 0 8px" }}>
                <button onClick={() => setVisibleCount(v => v + PAGE_SIZE)}
                  style={{ padding: "12px 32px", borderRadius: 12, background: "#02152C", color: "#F4AA24", fontWeight: 700, fontSize: 14, border: "none", cursor: "pointer" }}>
                  Ver más ({filtered.length - visibleCount} restantes)
                </button>
              </div>
            )}
          </main>
        </div>

        {/* ── Overlay carrito (mobile) ─────────────────────────────────────── */}
        {cartOpen && <div className="cart-overlay" style={{ display: "none" }} onClick={() => setCartOpen(false)} />}

        {/* ── Cart ─────────────────────────────────────────────────────────── */}
        {cartOpen && (
          <div className="cart-panel" style={{ width: 330, background: "#fff", borderLeft: "1px solid #e2e8f0", display: "flex", flexDirection: "column", position: "fixed", top: 0, right: 0, height: "100vh", zIndex: 160, boxShadow: "-8px 0 40px rgba(0,0,0,.12)" }}>
            <div style={{ padding: "16px 18px 12px", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>Pedido mayorista</span>
              <button style={{ color: "#94a3b8" }} onClick={() => setCartOpen(false)}><Icon name="close" /></button>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "10px 14px" }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 0", color: "#94a3b8" }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>🛒</div>
                  <div style={{ fontSize: 13 }}>El pedido está vacío</div>
                </div>
              ) : cart.map(item => {
                const key = item.variantSku ?? item.productId;
                return (
                  <div key={key} style={{ display: "flex", gap: 10, padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
                    <ProductImg product={item as any} size={44} radius={8} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3, color: "#0f172a" }}>{item.name}</div>
                      {item.variantLabel && <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 1 }}>{item.variantLabel}</div>}
                      <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 1 }}>
                        <span>Lista: {fmt(item.unitPrice * item.quantity, settings.currency)}</span>
                        {item.cdPrice && <span style={{ marginLeft: 8, color: "#0369a1", fontWeight: 600 }}>C/D: {fmt(item.cdPrice * item.quantity, settings.currency)}</span>}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                        <button onClick={() => updateQty(key, -1)} style={{ width: 24, height: 24, borderRadius: 5, border: "1.5px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", color: "#475569" }}>
                          <Icon name="minus" size={12} />
                        </button>
                        <span style={{ fontSize: 13, fontWeight: 600, minWidth: 20, textAlign: "center" as const, color: "#0f172a" }}>{item.quantity}</span>
                        <button onClick={() => updateQty(key, 1)} style={{ width: 24, height: 24, borderRadius: 5, border: "1.5px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", color: "#475569" }}>
                          <Icon name="plus" size={12} />
                        </button>
                        <button onClick={() => removeFromCart(key)} style={{ color: "#ef4444", marginLeft: 4 }}>
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ padding: "14px 18px", borderTop: "1px solid #e2e8f0" }}>
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", letterSpacing: ".06em" }}>TOTAL LISTA</span>
                  <span style={{ fontSize: 16, fontWeight: 700, color: "#64748b" }}>{fmt(cartTotal, settings.currency)}</span>
                </div>
                {cartTotalCD < cartTotal && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#0369a1", letterSpacing: ".06em" }}>TOTAL C/D</span>
                    <span style={{ fontSize: 22, fontWeight: 800, color: "#02152C" }}>{fmt(cartTotalCD, settings.currency)}</span>
                  </div>
                )}
                {cartTotalCD >= cartTotal && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontSize: 13, color: "#475569" }}>Total estimado</span>
                    <span style={{ fontSize: 22, fontWeight: 800, color: "#02152C" }}>{fmt(cartTotal, settings.currency)}</span>
                  </div>
                )}
              </div>
              {user && <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 8, textAlign: "center" as const }}>Pedido como <strong style={{ color: "#475569" }}>{user.name}</strong></div>}
              <button onClick={handleSendOrder} disabled={cart.length === 0 || orderSending}
                style={{ width: "100%", height: 46, borderRadius: 10, background: "#25D366", color: "#fff", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 8, opacity: cart.length === 0 ? 0.5 : 1, border: "none", cursor: "pointer" }}>
                <Icon name="whatsapp" size={20} />
                {orderSending ? "Enviando…" : user ? "Confirmar pedido" : "Iniciar sesión y pedir"}
              </button>
              {cart.length > 0 && (
                <button onClick={() => setCart([])} style={{ width: "100%", height: 36, borderRadius: 8, border: "1.5px solid #e2e8f0", color: "#475569", fontSize: 13, fontWeight: 500, background: "#fff", cursor: "pointer" }}>
                  Vaciar pedido
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Product modal ──────────────────────────────────────────────────────── */}
      {selected && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.75)", zIndex: 200, display: "flex", alignItems: isMobile ? "flex-end" : "center", justifyContent: "center", padding: isMobile ? 0 : 16 }} onClick={e => { if (e.target === e.currentTarget) closeProduct(); }}>
          <div style={{ background: "var(--surface)", borderRadius: isMobile ? "20px 20px 0 0" : 18, maxWidth: 860, width: "100%", maxHeight: isMobile ? "92vh" : "92vh", overflow: "hidden", display: "flex", flexDirection: "column", border: "1px solid var(--border)", boxShadow: "var(--shadow-lg)" }}>

            {/* Imagen grande */}
            <div style={{ position: "relative", height: isMobile ? 200 : 380, flexShrink: 0, background: "var(--surface2)", overflow: "hidden" }}>
              {selected.image
                ? <img src={selected.image} alt="" style={{ width: "100%", height: "100%", objectFit: "contain", cursor: "zoom-in" }} onClick={() => setLightbox(selected.image)} />
                : <div style={{ width: "100%", height: "100%", background: selected.imageColor, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 100 }}>{selected.imageIcon}</div>
              }
              <button style={{ position: "absolute", top: 12, right: 12, background: "rgba(0,0,0,.5)", border: "none", borderRadius: "50%", width: 36, height: 36, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} onClick={() => closeProduct()}>
                <Icon name="close" size={18} />
              </button>
              <div style={{ position: "absolute", top: 12, left: 12, display: "flex", gap: 6 }}>
                {selected.tag && <Tag label={selected.tag} accent={accent} />}
              </div>
            </div>

            {/* Info */}
            <div style={{ padding: "16px 22px 0", borderBottom: "1px solid var(--border)" }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text3)", letterSpacing: ".5px", textTransform: "uppercase" as const, marginBottom: 3 }}>{selected.brand}</div>
              <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.25, marginBottom: 4 }}>{selected.name}</div>
              <div style={{ fontSize: 11, color: "var(--text3)", fontFamily: "monospace", marginBottom: 8 }}>SKU: {ingcoCodeMap[selected.sku] || selected.sku}</div>
              <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, marginBottom: 14 }}>{selected.description}</p>
            </div>

            {/* Modal body */}
            <div style={{ padding: "18px 22px", overflowY: "auto", flex: 1 }}>
              {/* Specs */}
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text3)", letterSpacing: "1px", textTransform: "uppercase" as const, marginBottom: 12 }}>Especificaciones</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 20px", marginBottom: 20 }}>
                {Object.entries((selected.specs ?? {}) as Record<string, string>).map(([k, v]) => (
                  <div key={k} style={{ borderBottom: "1px solid var(--border)", paddingBottom: 7 }}>
                    <div style={{ fontSize: 11, color: "var(--text3)", fontWeight: 600, marginBottom: 2 }}>{k}</div>
                    <div style={{ fontSize: 13, color: "var(--text)", fontWeight: 500 }}>{v}</div>
                  </div>
                ))}
              </div>

              {/* Variants */}
              {selected.variants && selected.variants.length > 0 && (
                <>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text3)", letterSpacing: "1px", textTransform: "uppercase" as const, marginBottom: 10 }}>Variantes</div>
                  <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 8, marginBottom: 8 }}>
                    {selected.variants.map(v => {
                      const active = selectedVariant?.sku === v.sku;
                      return (
                        <button key={v.sku} onClick={() => setSelectedVariant(v)}
                          style={{ padding: "8px 14px", borderRadius: 9, border: `1.5px solid ${active ? accent : "var(--border2)"}`, background: active ? accent + "15" : "transparent", color: active ? accent : "var(--text)", fontSize: 13, fontWeight: active ? 600 : 400 }}
                        >
                          <div>{v.label}</div>
                          {user && <div style={{ fontSize: 11, color: active ? accent : "var(--text3)", marginTop: 2 }}>{fmt(v.price, settings.currency)}</div>}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Modal footer */}
            <div style={{ padding: "14px 18px", borderTop: "1px solid var(--border)", background: "var(--surface2)" }}>
              {user ? (
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: isMobile ? "wrap" : "nowrap" as any }}>
                  {/* Qty */}
                  <div style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--surface3)", borderRadius: 9, padding: "6px 6px" }}>
                    <button onClick={() => setDetailQty(q => Math.max(selected.minQty, q - 1))} style={{ width: 30, height: 30, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text2)" }}>
                      <Icon name="minus" size={14} />
                    </button>
                    <span style={{ fontSize: 15, fontWeight: 700, minWidth: 32, textAlign: "center" }}>{detailQty}</span>
                    <button onClick={() => setDetailQty(q => q + 1)} style={{ width: 30, height: 30, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text2)" }}>
                      <Icon name="plus" size={14} />
                    </button>
                  </div>
                  {/* Price */}
                  <div style={{ flex: 1 }}>
                    {selected.salePrice ? (
                      <>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                          <span style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", letterSpacing: ".08em" }}>LISTA</span>
                          <span style={{ fontSize: 15, fontWeight: 600, color: "#64748b" }}>{fmt(selected.price, settings.currency)}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontSize: 10, fontWeight: 700, color: "#0369a1", letterSpacing: ".08em" }}>C/D</span>
                          <span style={{ fontSize: 22, fontWeight: 800, color: "var(--text)" }}>{fmt(selected.salePrice * detailQty, settings.currency)}</span>
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>
                          {fmt(selected.salePrice, settings.currency)} c/u · mín. {selected.minQty} u.
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{ fontSize: 22, fontWeight: 800, color: "var(--text)" }}>
                          {fmt(currentPrice * detailQty, settings.currency)}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text3)" }}>
                          {fmt(currentPrice, settings.currency)} c/u · mín. {selected.minQty} u.
                          {selected.priceRetail && <span> · PVP {fmt(selected.priceRetail, settings.currency)}</span>}
                        </div>
                      </>
                    )}
                  </div>
                  {/* Add */}
                  <button
                    onClick={() => addToCart(selected, detailQty, selectedVariant)}
                    style={{ height: 46, padding: "0 24px", borderRadius: 10, background: accent, color: "#000", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, flex: isMobile ? 1 : undefined }}
                  >
                    <Icon name="cart" size={16} />
                    Agregar al pedido
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => { closeProduct(); setLoginOpen(true); }}
                  style={{ width: "100%", height: 48, borderRadius: 12, background: accent, color: "#000", fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, border: "none", cursor: "pointer" }}
                >
                  🔒 Iniciá sesión para ver precios y pedir
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Login modal ────────────────────────────────────────────────────────── */}
      {loginOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.75)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={e => { if (e.target === e.currentTarget) setLoginOpen(false); }}>
          <div style={{ background: "#fff", borderRadius: 20, width: "100%", maxWidth: 420, boxShadow: "0 24px 60px rgba(0,0,0,.35)", overflow: "hidden" }}>

            {/* Header */}
            <div style={{ background: "#02152C", padding: "24px 28px 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <span style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>Catálogo Mayorista</span>
                <button onClick={() => setLoginOpen(false)} style={{ color: "rgba(255,255,255,.5)", background: "none", border: "none", cursor: "pointer" }}><Icon name="close" size={18} /></button>
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                {(["login", "register"] as const).map(t => (
                  <button key={t} onClick={() => { setLoginTab(t); setLoginError(""); setRegMsg(""); }}
                    style={{ flex: 1, height: 38, borderRadius: "8px 8px 0 0", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700,
                      background: loginTab === t ? "#fff" : "transparent",
                      color: loginTab === t ? "#02152C" : "rgba(255,255,255,.6)" }}>
                    {t === "login" ? "Iniciá sesión" : "Crear cuenta"}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ padding: 28 }}>
              {loginTab === "login" ? (
                <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {[
                    { label: "Email", type: "email", value: loginEmail, set: setLoginEmail, placeholder: "tu@email.com" },
                    { label: "Contraseña", type: "password", value: loginPass, set: setLoginPass, placeholder: "••••••••" },
                  ].map(f => (
                    <div key={f.label} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" as const, letterSpacing: ".6px" }}>{f.label}</label>
                      <input type={f.type} required value={f.value} onChange={e => f.set(e.target.value)} placeholder={f.placeholder}
                        style={{ height: 42, borderRadius: 9, border: `1.5px solid ${loginError ? "#ef4444" : "#e2e8f0"}`, padding: "0 14px", fontSize: 14, color: "#0f172a", outline: "none", background: "#f8fafc" }} />
                    </div>
                  ))}
                  {loginError && <div style={{ fontSize: 13, color: loginError.startsWith("✓") || loginError.startsWith("Ingresá tu email") ? "#475569" : "#ef4444", fontWeight: 500 }}>{loginError}</div>}
                  <button type="submit" disabled={loginLoading}
                    style={{ height: 44, borderRadius: 9, background: "#F4AA24", color: "#02152C", fontSize: 14, fontWeight: 800, border: "none", cursor: "pointer", opacity: loginLoading ? 0.7 : 1, marginTop: 4 }}>
                    {loginLoading ? "Ingresando…" : "Ingresar"}
                  </button>
                  <button type="button" onClick={async () => {
                    if (!loginEmail) { setLoginError("Ingresá tu email para recuperar la contraseña"); return; }
                    const { error } = await supabase.auth.resetPasswordForEmail(loginEmail, {
                      redirectTo: `${window.location.origin}/reset-password`,
                    });
                    if (error) setLoginError("Error: " + error.message);
                    else setLoginError("✓ Te enviamos un email para restablecer tu contraseña");
                  }} style={{ background: "none", border: "none", color: "#475569", fontSize: 12, cursor: "pointer", textDecoration: "underline", textAlign: "center" as const }}>
                    ¿Olvidaste tu contraseña?
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {[
                    { label: "Nombre y apellido", value: regName, set: setRegName, placeholder: "Juan García" },
                    { label: "Nombre comercial / Negocio", value: regBusiness, set: setRegBusiness, placeholder: "Ferretería El Clavo" },
                    { label: "Celular / WhatsApp", value: regPhone, set: setRegPhone, placeholder: "+54 9 11 1234-5678" },
                    { label: "Dirección", value: regAddress, set: setRegAddress, placeholder: "Av. Corrientes 1234, CABA" },
                    { label: "Email", type: "email", value: loginEmail, set: setLoginEmail, placeholder: "tu@email.com" },
                    { label: "Contraseña", type: "password", value: loginPass, set: setLoginPass, placeholder: "Mínimo 6 caracteres" },
                  ].map(f => (
                    <div key={f.label} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" as const, letterSpacing: ".6px" }}>{f.label}</label>
                      <input type={(f as any).type ?? "text"} required value={f.value} onChange={e => f.set(e.target.value)} placeholder={f.placeholder}
                        style={{ height: 40, borderRadius: 9, border: "1.5px solid #e2e8f0", padding: "0 14px", fontSize: 14, color: "#0f172a", outline: "none", background: "#f8fafc" }} />
                    </div>
                  ))}
                  {regMsg && <div style={{ fontSize: 13, color: regMsg.startsWith("✓") ? "#16a34a" : "#ef4444", fontWeight: 500 }}>{regMsg}</div>}
                  <button type="submit" disabled={loginLoading}
                    style={{ height: 44, borderRadius: 9, background: "#02152C", color: "#fff", fontSize: 14, fontWeight: 800, border: "none", cursor: "pointer", opacity: loginLoading ? 0.7 : 1, marginTop: 4 }}>
                    {loginLoading ? "Creando cuenta…" : "Crear mi cuenta"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{ position: "fixed", inset: 0, zIndex: 400, background: "rgba(0,0,0,.92)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "zoom-out", padding: 16 }}
        >
          <img
            src={lightbox}
            alt=""
            style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: 8, boxShadow: "0 8px 40px rgba(0,0,0,.8)" }}
          />
          <button
            onClick={() => setLightbox(null)}
            style={{ position: "absolute", top: 16, right: 16, background: "rgba(255,255,255,.15)", border: "none", borderRadius: "50%", width: 40, height: 40, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
          >
            <Icon name="close" size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
