const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://kobomarket-api-kuzv.onrender.com/api/v1";
export type Product = {
  _id: string; name: string; slug?: string; description: string; priceKobo: number;
  stock: number; category: string; images?: string[];
  store?: { storeName?: string; slug?: string };
};
export type ProductResponse = {
  success: boolean; count: number; data: Product[];
  pagination?: { limit: number; hasMore: boolean; nextCursor: string | null };
};
export async function getProducts(params: Record<string, string> = {}) {
  const url = new URL(`${API_BASE_URL}/products`);
  Object.entries(params).forEach(([key, value]) => { if (value) url.searchParams.set(key, value); });
  try {
    const response = await fetch(url.toString(), { cache: "no-store", headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Product request failed: ${response.status}`);
    return (await response.json()) as ProductResponse;
  } catch (error) {
    console.error("KoboMarket API request failed:", error);
    return { success: false, count: 0, data: [], pagination: { limit: 20, hasMore: false, nextCursor: null } } satisfies ProductResponse;
  }
}
export function formatNaira(priceKobo: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(priceKobo / 100);
}
export function productImage(product: Product) { return product.images?.[0] || ""; }
