import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { getProducts } from "@/lib/api";
import { ProductCard } from "@/components/product-card";
export const metadata = { title: "Shop all products" };
export default async function ProductsPage({ searchParams }: { searchParams: Promise<{search?:string;category?:string}> }) {
  const params = await searchParams;
  const query = { ...(params.search ? {search:params.search} : {}), ...(params.category ? {category:params.category} : {}), limit:"50" };
  const result = await getProducts(query); const products = result.data || [];
  const heading = params.search ? "Search results for “" + params.search + "”" : params.category ? params.category.replace(/-/g," ") : "Explore the marketplace";
  return <section className="page-section shell"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>Marketplace</span></div>
    <div className="page-heading"><div><span className="eyebrow">THE KOBOMARKET EDIT</span><h1>{heading}</h1><p>Find something useful, thoughtful or just right for you.</p></div><form action="/products" className="listing-search"><Search size={17}/><input name="search" defaultValue={params.search} placeholder="Search products…"/><button>Search</button></form></div>
    <div className="listing-meta"><span>{products.length} {products.length===1?"product":"products"} found</span><Link href="/sell">Want to sell here? <ArrowRight size={14}/></Link></div>
    {products.length ? <div className="product-grid">{products.map(product=><ProductCard key={product._id} product={product}/>)}</div> : <div className="empty-products listing-empty"><div className="empty-icon">⌕</div><h3>No products to show just yet.</h3><p>{params.search?"Try a different search, or browse all products.":"Our vendors are preparing their first listings. Come back soon."}</p><Link href="/products" className="button button-dark">Browse all products</Link></div>}
  </section>;
}
