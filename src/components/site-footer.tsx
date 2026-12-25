import Link from "next/link";
export function SiteFooter() {
  return <footer className="site-footer"><div className="shell footer-grid">
    <div className="footer-brand"><Link href="/" className="brand"><span className="brand-mark">K</span><span>Kobo<span className="brand-accent">Market</span></span></Link><p>Discover great products. Support local businesses. Shop with confidence.</p></div>
    <div><h3>Shop</h3><Link href="/products">All products</Link><Link href="/products?category=fashion">Fashion</Link><Link href="/products?category=electronics">Electronics</Link></div>
    <div><h3>Sell</h3><Link href="/sell">Become a vendor</Link><Link href="/login">Vendor sign in</Link></div>
    <div><h3>Help</h3><Link href="/orders">Track an order</Link><Link href="/account">My account</Link></div>
  </div><div className="shell footer-bottom"><span>© {new Date().getFullYear()} KoboMarket. All rights reserved.</span><span>Made for shoppers and sellers in Nigeria.</span></div></footer>;
}
