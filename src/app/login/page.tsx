import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
export const metadata = { title: "Log in" };
export default function LoginPage(){return <section className="auth-page"><div className="auth-panel"><Link href="/" className="auth-back">← Back to marketplace</Link><span className="eyebrow">WELCOME BACK</span><h1>Good to see you.</h1><p className="auth-intro">Log in to continue shopping and manage your KoboMarket account.</p><AuthForm mode="login"/></div><div className="auth-aside"><div className="auth-aside-mark">K</div><h2>Your marketplace.<br/>Your possibilities.</h2><p>Discover great finds and keep your orders, wallet and favourite vendors in one place.</p></div></section>}
