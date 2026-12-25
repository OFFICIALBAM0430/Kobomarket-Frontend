"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Package, WalletCards, Store, LogOut, UserRound, ShieldCheck } from "lucide-react";
import { apiRequest } from "@/lib/client-api";
type User={firstName?:string;roles?:string[];email?:string};
export default function AccountPage(){
  const router=useRouter(); const [user,setUser]=useState<User|null>(null);
  useEffect(()=>{const token=sessionStorage.getItem("kobomarket_access_token");const saved=sessionStorage.getItem("kobomarket_user");if(!token){router.replace("/login");return;}if(saved){try{setUser(JSON.parse(saved) as User)}catch{setUser({})}}},[router]);
  async function logout(){const refreshToken=sessionStorage.getItem("kobomarket_refresh_token");try{if(refreshToken)await apiRequest("/auth/logout",{method:"POST",body:JSON.stringify({refreshToken})})}catch{}sessionStorage.removeItem("kobomarket_access_token");sessionStorage.removeItem("kobomarket_refresh_token");sessionStorage.removeItem("kobomarket_user");router.replace("/");}
  return <section className="shell page-section account-page"><span className="eyebrow">YOUR KOBOMARKET</span><h1>Hello{user?.firstName?", "+user.firstName:""}.</h1><p className="account-intro">Manage your marketplace activity from one place.</p><div className="account-grid">
    <Link href="/orders" className="account-tile"><Package/><b>My orders</b><span>View purchases and delivery updates.</span></Link>
    <Link href="/wallet" className="account-tile"><WalletCards/><b>My wallet</b><span>Check your balance and transactions.</span></Link>
    <Link href="/sell" className="account-tile"><Store/><b>Vendor centre</b><span>Start or manage your vendor store.</span></Link>
    {user?.roles?.includes("admin") && <Link href="/admin" className="account-tile"><ShieldCheck/><b>Admin dashboard</b><span>Manage marketplace operations and vendor approvals.</span></Link>}
    <div className="account-tile"><UserRound/><b>Account profile</b><span>{user?.email||"Your account details"}</span></div>
  </div><button onClick={logout} className="account-logout"><LogOut size={16}/> Log out</button></section>;
}
