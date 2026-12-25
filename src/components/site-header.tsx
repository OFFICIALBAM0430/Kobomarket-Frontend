import Link from "next/link";
import { Search, ShoppingBag, Menu, Store } from "lucide-react";
const categories = [["Fashion", "/products?category=fashion"], ["Electronics", "/products?category=electronics"], ["Home & Living", "/products?category=home"], ["Beauty", "/products?category=beauty"], ["Sports", "/products?category=sports"]];
export function SiteHeader() {
  return <header className="site-header">
    <div className="top-strip">A better way to shop and sell across Nigeria.</div>
    <div className="header-main shell">
      <Link href="/" className="brand" aria-label="KoboMarket home"><span className="brand-mark">K</span><span>Kobo<span className="brand-accent">Market</span></span></Link>
      <form action="/products" className="search-box"><Search size={18}/><input name="search" placeholder="Search products, stores and more..." aria-label="Search products"/><button type="submit">Search</button></form>
      <nav className="header-actions" aria-label="Main navigation"><Link href="/sell" className="sell-link"><Store size={17}/> Sell on KoboMarket</Link><Link href="/cart" className="icon-link" aria-label="Shopping cart"><ShoppingBag size={21}/></Link><Link href="/login" className="login-link">Log in</Link><Link href="/register" className="signup-link">Create account</Link></nav>
      <details className="mobile-nav"><summary className="mobile-menu" aria-label="Open navigation"><Menu size={23}/></summary><div className="mobile-nav-panel"><Link href="/products">Shop products</Link><Link href="/sell">Sell on KoboMarket</Link><Link href="/cart">Shopping cart</Link><Link href="/login">Log in</Link><Link href="/register">Create account</Link></div></details>
    </div>
    <div className="category-nav"><div className="shell category-nav-inner"><Link href="/products" className="all-categories">Explore categories</Link>{categories.map(([label, href]) => <Link href={href} key={label}>{label}</Link>)}<Link href="/sell" className="vendor-nav">Start selling <span>↗</span></Link></div></div>
  </header>;
}
