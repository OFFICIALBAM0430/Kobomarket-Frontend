import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
export const metadata: Metadata = {
  title: { default: "KoboMarket | Shop smarter. Sell better.", template: "%s | KoboMarket" },
  description: "Discover products from independent Nigerian vendors and shop with confidence on KoboMarket."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteHeader/><main>{children}</main><SiteFooter/></body></html>;
}
