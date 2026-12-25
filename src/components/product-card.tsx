import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/api";
import { formatNaira, productImage } from "@/lib/api";
export function ProductCard({ product }: { product: Product }) {
  const image = productImage(product);
  return <article className="product-card"><Link href={`/products/${product._id}`} className="product-image">
    {image ? <img src={image} alt={product.name}/> : <div className="image-placeholder"><ShoppingBag size={30}/><span>Product image</span></div>}
    {product.stock <= 0 && <span className="stock-tag">Out of stock</span>}
  </Link><div className="product-info"><p className="product-category">{product.category}</p><Link href={`/products/${product._id}`} className="product-name">{product.name}</Link><strong className="product-price">{formatNaira(product.priceKobo)}</strong><span className="store-name">{product.store?.storeName || "KoboMarket vendor"}</span></div></article>;
}
