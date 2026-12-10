"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, ArrowLeft, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [visible,setVisible]=useState(false);
  const [error,setError]=useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if(loading)return;
    setError("");setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Login failed.");

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return <main className="min-h-dvh bg-[#F5F3FA] px-4 py-8 sm:px-8"><div className="mx-auto flex max-w-6xl items-center justify-between"><Link href="/"><Logo size={32}/></Link><Link href="/auth/login" className="text-sm font-semibold text-text-secondary hover:text-violet">Business login</Link></div><div className="mx-auto grid min-h-[75vh] max-w-5xl items-center gap-6 py-10 lg:grid-cols-[1fr_1fr]"><div className="biz-grid-backdrop flex min-h-[350px] flex-col justify-between overflow-hidden rounded-[28px] bg-ink p-8 text-white sm:p-10"><div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10"><ShieldCheck className="h-7 w-7"/></div><div className="mt-10"><p className="text-xs font-semibold uppercase tracking-widest text-violet-100">Restricted access</p><h1 className="mt-3 text-4xl font-semibold leading-tight">Platform administration.</h1><p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">Manage business workspaces and platform settings through a separate administrator account.</p></div><p className="mt-8 text-xs text-white/60">This sign-in is not for business owners or staff.</p></div><div className="biz-surface p-6 sm:p-10"><Link href="/" className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-violet"><ArrowLeft className="h-4 w-4"/>Back to home</Link><p className="biz-kicker mt-8">Administrator sign-in</p><h2 className="mt-2 text-3xl font-semibold">Welcome, admin.</h2><p className="mt-3 text-sm leading-relaxed text-text-secondary">Enter your configured platform administrator password. No business email is required.</p><form onSubmit={handleSubmit} className="mt-7 space-y-4"><div className="relative"><Input label="Admin password" type={visible?"text":"password"} autoComplete="current-password" required value={password} className="pr-12" onChange={e=>setPassword(e.target.value)}/><button type="button" aria-label={visible?"Hide password":"Show password"} aria-pressed={visible} onClick={()=>setVisible(v=>!v)} className="absolute bottom-1 right-1 grid h-10 w-10 place-items-center rounded-lg text-text-secondary hover:bg-slate-50">{visible?<EyeOff className="h-4 w-4"/>:<Eye className="h-4 w-4"/>}</button></div>{error&&<p role="alert" className="rounded-xl border border-error/15 bg-error-50 p-3 text-sm text-error">{error}</p>}<Button type="submit" fullWidth size="lg" loading={loading}>Sign in to admin</Button></form></div></div></main>;
}
