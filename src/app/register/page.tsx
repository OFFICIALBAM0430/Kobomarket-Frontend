import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
export const metadata = { title: "Create account" };
export default function RegisterPage(){return <section className="auth-page"><div className="auth-panel"><Link href="/" className="auth-back">← Back to marketplace</Link><span className="eyebrow">JOIN KOBOMARKET</span><h1>Let's get you started.</h1><p className="auth-intro">Create your account to shop from independent vendors across Nigeria.</p><AuthForm mode="register"/></div><div className="auth-aside"><div className="auth-aside-mark">K</div><h2>Good finds.<br/>Great community.</h2><p>One account brings your shopping, orders and marketplace experience together.</p></div></section>}
