import Link from "next/link";
import { ArrowRight, ShieldCheck, Store, Truck, WalletCards } from "lucide-react";
import { getProducts } from "@/lib/api";
import { ProductCard } from "@/components/product-card";

// Product data is fetched with cache: "no-store", so this page must render per request.
export const dynamic = "force-dynamic";

const categoryTiles = [
  { name: "Fashion & Style", detail: "Everyday looks, made yours", icon: "✳", tone: "peach", href: "/products?category=fashion" },
  { name: "Electronics", detail: "Tech for the way you live", icon: "⌁", tone: "blue", href: "/products?category=electronics" },
  { name: "Home & Living", detail: "Make your space feel like home", icon: "⌂", tone: "green", href: "/products?category=home" },
  { name: "Beauty & Care", detail: "A little care goes a long way", icon: "✿", tone: "lilac", href: "/products?category=beauty" }
];
export default async function HomePage() {
  const result = await getProducts({ limit: "8" });
  const products = result.data || [];
  return <>
    <section className="hero"><div className="shell hero-inner"><div className="hero-copy">
      <span className="eyebrow"><span className="eyebrow-dot"/> YOUR MARKETPLACE, REIMAGINED</span>
      <h1>Good finds.<br/><span>Great value.</span><br/>All in one place.</h1>
      <p>Discover products from independent vendors across Nigeria. Shop what you love and support the people behind the businesses.</p>
      <div className="hero-buttons"><Link href="/products" className="button button-dark">Explore products <ArrowRight size={17}/></Link><Link href="/sell" className="button button-light">Start selling</Link></div>
      <div className="hero-proof"><ShieldCheck size={17}/><span>A marketplace built around trust and transparency.</span></div>
    </div><div className="hero-art" aria-label="KoboMarket marketplace illustration">
      <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
      <div className="art-card-main"><span className="art-card-label">THE GOOD FINDS EDIT</span><div className="art-shapes"><div className="shape shape-one"/><div className="shape shape-two"/><div className="shape shape-three"/></div><strong>Find your<br/>next favourite.</strong><span className="art-card-caption">Discover something good today.</span></div>
      <div className="floating-note note-top">✦ Made for you</div><div className="floating-note note-bottom"><span className="note-icon">↗</span><span><b>Shop local</b><small>Support growing businesses</small></span></div><div className="hero-spark spark-one">✳</div><div className="hero-spark spark-two">✦</div>
    </div></div></section>
    <section className="trust-row"><div className="shell trust-grid">
      <div><ShieldCheck/><span><b>Shop with confidence</b><small>Secure marketplace experience</small></span></div><div><Store/><span><b>Independent vendors</b><small>Discover local businesses</small></span></div><div><WalletCards/><span><b>Wallet-powered checkout</b><small>Clear, trackable payments</small></span></div><div><Truck/><span><b>Order updates</b><small>Stay in the know</small></span></div>
    </div></section>
    <section className="section shell"><div className="section-heading"><div><span className="eyebrow">FIND YOUR SOMETHING</span><h2>Explore categories</h2><p>A little inspiration for wherever life takes you.</p></div><Link href="/products" className="text-link">View all products <ArrowRight size={16}/></Link></div>
      <div className="category-grid">{categoryTiles.map(item=><Link href={item.href} key={item.name} className={`category-tile ${item.tone}`}><span className="category-icon">{item.icon}</span><span className="category-name">{item.name}</span><span className="category-detail">{item.detail}</span><span className="category-arrow"><ArrowRight size={17}/></span></Link>)}</div>
    </section>
    <section className="section products-section"><div className="shell"><div className="section-heading"><div><span className="eyebrow">A WORLD OF GOOD FINDS</span><h2>Popular right now</h2><p>Fresh discoveries from KoboMarket vendors.</p></div><Link href="/products" className="text-link">Browse marketplace <ArrowRight size={16}/></Link></div>
      {products.length ? <div className="product-grid">{products.map(product=><ProductCard key={product._id} product={product}/>)}</div> : <div className="empty-products"><div className="empty-icon">✳</div><h3>Your next great find is on its way.</h3><p>We're getting the marketplace ready. Check back soon for products from our vendors.</p><Link href="/sell" className="button button-dark">Become a vendor <ArrowRight size={16}/></Link></div>}
    </div></section>
    <section className="sell-banner shell"><div><span className="eyebrow">HAVE SOMETHING TO SELL?</span><h2>Turn your business into<br/>someone's next great find.</h2><p>Join KoboMarket and reach customers looking for exactly what you offer.</p><Link href="/sell" className="button button-dark">Start your store <ArrowRight size={17}/></Link></div><div className="sell-banner-art"><div className="banner-circle">K</div><span className="banner-star">✳</span><span className="banner-small">YOUR BUSINESS<br/>BELONGS HERE</span></div></section>
  </>;
}
