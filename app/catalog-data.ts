// @ts-nocheck
export type Variant = {
  label: string;
  sku: string;
  price: number;
  stock: number;
};

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  sku: string;
  description: string;
  image: string;
  imageColor: string;
  imageIcon: string;
  tag?: string;
  specs?: Record<string, string>;
  variants?: Variant[];
  price: number;
  priceRetail?: number;
  minQty: number;
  stock: number;
  onSale: boolean;
  salePrice?: number;
};

export type AppSettings = {
  businessName: string;
  tagline: string;
  logoText: string;
  accentColor: string;
  currency: string;
  whatsappNumber: string;
  contactEmail: string;
};

export function cloneProducts(products: Product[]): Product[] {
  return JSON.parse(JSON.stringify(products));
}

export const CATEGORIES = [
  "Adhesivos y Selladores",
  "Alicates y Pinzas",
  "Amoladoras y Pulidoras",
  "Aspiradoras",
  "Automotriz",
  "Baterías y Cargadores",
  "Brocas",
  "Cintas y Embalaje",
  "Compresores y Neumáticas",
  "Destornilladores",
  "Discos y Abrasivos",
  "Generadores",
  "Grapadoras y Clavadoras",
  "Herramientas de Construcción",
  "Impermeabilizantes",
  "Jardín y Riego",
  "Lijadoras",
  "Llaves y Dados",
  "Lubricantes",
  "Martillos y Mazas",
  "Medición",
  "Organización y Almacenamiento",
  "Pinturas y Aerosoles",
  "Pistolas",
  "Plomería",
  "Repuestos y Accesorios",
  "Rotomartillos",
  "Sierras",
  "Taladros y Atornilladores",
  "Termofusión",
] as const;

export type Category = typeof CATEGORIES[number];

export const BRANDS = [
  "MOTA",
  "SANIPLAST",
  "INGCO",
  "SIKA",
  "GAMA PINTURAS",
  "TELPLAST",
  "SINTEPLAST",
  "ALIAFOR",
  "PENETRIT",
  "REFRIWATER",
  "OTROS",
] as const;

export type Brand = typeof BRANDS[number];

export const PRODUCTS_KEY = "mota_products_v6";
export const CART_KEY = "mota_cart_v1";
export const APP_SETTINGS_KEY = "mota_app_settings_v1";

export const DEFAULT_APP_SETTINGS: AppSettings = {
  businessName: "Narom Group",
  tagline: "Distribuidor mayorista para ferreterías",
  logoText: "NRM",
  accentColor: "#F4AA24",
  currency: "ARS",
  whatsappNumber: "5492613020015",
  contactEmail: "ventas@naromgroup.com.ar",
};
