"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/client-api";
type Mode = "login" | "register";
export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [step,setStep] = useState<"details"|"verify">("details");
  const [firstName,setFirstName] = useState(""); const [lastName,setLastName] = useState("");
  const [email,setEmail] = useState(""); const [password,setPassword] = useState("");
  const [code,setCode] = useState(""); const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState(""); const [error,setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      if (step === "verify") {
        await apiRequest("/auth/verify-email", { method:"POST", body:JSON.stringify({email,verificationCode:code}) });
        setMessage("Email verified. You can now sign in."); setStep("details"); router.push("/login?verified=1");
      } else if (mode === "register") {
        const result = await apiRequest<{message:string}>("/auth/register", { method:"POST", body:JSON.stringify({firstName,lastName,email,password}) });
        setMessage(result.message || "Account created. Check your email for the verification code."); setStep("verify");
      } else {
        const result = await apiRequest<{data:{accessToken:string;refreshToken:string;user:{firstName:string;roles:string[]}}}>("/auth/login", { method:"POST", body:JSON.stringify({email,password}) });
        sessionStorage.setItem("kobomarket_access_token",result.data.accessToken);
        sessionStorage.setItem("kobomarket_refresh_token",result.data.refreshToken);
        sessionStorage.setItem("kobomarket_user",JSON.stringify(result.data.user));
        router.push("/account"); router.refresh();
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  const isRegister = mode === "register";
  return <form className="auth-form" onSubmit={submit}>
    {step === "details" && isRegister && <div className="auth-name-row"><label>First name<input required minLength={2} value={firstName} onChange={e=>setFirstName(e.target.value)} autoComplete="given-name" placeholder="First name"/></label><label>Last name<input required minLength={2} value={lastName} onChange={e=>setLastName(e.target.value)} autoComplete="family-name" placeholder="Last name"/></label></div>}
    {step !== "verify" && <><label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com"/></label><label>Password<input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={isRegister?"new-password":"current-password"} placeholder="At least 8 characters"/></label></>}
    {step === "verify" && <><p className="auth-hint">We sent a six-digit verification code to <b>{email}</b>. The code expires after 10 minutes.</p><label>Verification code<input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="000000"/></label></>}
    {error && <p className="form-alert error" role="alert">{error}</p>}{message && <p className="form-alert success" role="status">{message}</p>}
    <button className="button button-dark auth-submit" disabled={busy}>{busy?"Please wait…":step==="verify"?"Verify email":isRegister?"Create account":"Log in"}</button>
    {step === "details" && <p className="auth-switch">{isRegister?"Already have an account?":"New to KoboMarket?"} <Link href={isRegister?"/login":"/register"}>{isRegister?"Log in":"Create an account"}</Link></p>}
  </form>;
}
