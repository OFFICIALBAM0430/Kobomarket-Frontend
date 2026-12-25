import Link from "next/link";
import { notFound } from "next/navigation";
import { ShoppingBag, ShieldCheck } from "lucide-react";
import { formatNaira, Product } from "@/lib/api";
const API = process.env.NEXT_PUBLIC_API_URL || "https://kobomarket-api-kuzv.onrender.com/api/v1";
async function getProduct(id:string):Promise<Product|null>{
  try { const response=await fetch(`${API}/products/${encodeURIComponent(id)}`,{cache:"no-store"}); if(!response.ok)return null; const payload=await response.json(); return payload.data||null; } catch{return null;}
}
export default async function ProductDetailPage({params}:{params:Promise<{productId:string}>}){
  const {productId}=await params; const product=await getProduct(productId); if(!product)notFound();
  const image=product.images?.[0];
  return <section className="shell page-section"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/products">Marketplace</Link><span>/</span><span>{product.name}</span></div>
    <div className="detail-layout"><div className="detail-image">{image?<img src={image} alt={product.name}/>:<div className="image-placeholder"><ShoppingBag size={42}/><span>Product image coming soon</span></div>}</div>
      <div className="detail-copy"><span className="eyebrow">{product.category}</span><h1>{product.name}</h1><strong className="detail-price">{formatNaira(product.priceKobo)}</strong><p className="detail-description">{product.description}</p><div className="detail-stock">{product.stock>0?<span className="in-stock">● In stock ({product.stock} available)</span>:<span className="out-stock">Currently unavailable</span>}</div>
        <div className="detail-vendor"><span>Sold by</span><b>{product.store?.storeName||"KoboMarket vendor"}</b></div>
        <Link href="/login" className="button button-dark detail-add"><ShoppingBag size={17}/> Log in to add to cart</Link>
        <div className="detail-assurance"><ShieldCheck size={18}/><span>Secure marketplace checkout<br/><small>Wallet-powered payments and order updates.</small></span></div>
      </div>
    </div>
  </section>;
}
