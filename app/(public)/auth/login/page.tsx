import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/organisms/LoginForm";
import { Logo } from "@/components/ui/Logo";
import { getWhatsAppLink } from "@/lib/config";
import { getPlatformConfigServer } from "@/lib/platform-config";

export default async function LoginPage() {
  const config=await getPlatformConfigServer();
  const whatsappLink=getWhatsAppLink(config.whatsappNumber,config.whatsappMessage);
  return <div className="mx-auto grid min-h-[calc(100vh-9rem)] max-w-6xl items-center gap-6 px-4 py-10 sm:px-8 sm:py-14 lg:grid-cols-[1fr_1fr]">
    <div className="relative hidden h-full min-h-[520px] flex-col justify-between overflow-hidden rounded-[28px] biz-grid-backdrop bg-ink p-10 text-white lg:flex">
      <div aria-hidden className="pointer-events-none absolute -right-28 -top-24 h-80 w-80 rounded-full bg-violet/40 blur-3xl" />
      <div className="relative flex items-center gap-3"><div className="rounded-xl bg-white p-2"><Logo size={30} showWordmark={false}/></div><span className="text-xl font-bold">BizStock</span></div>
      <div className="relative"><p className="text-xs font-semibold uppercase tracking-widest text-violet-100">Your business. In view.</p><h2 className="mt-4 text-4xl font-bold leading-tight tracking-tight">Your shop, in good order.</h2><p className="mt-4 leading-relaxed text-slate-300">Manage products, record sales and keep your inventory up to date from the workspace you already know.</p><div className="mt-8 space-y-3 text-sm text-slate-200">{["Your business catalogue","Stock movements and sales","Owner and staff access"].map(t=><p key={t} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-violet-100"/>{t}</p>)}</div></div>
      <p className="relative flex items-center gap-2 text-xs text-slate-400"><ShieldCheck className="h-4 w-4"/> Sign in using your assigned business account.</p>
    </div>
    <div className="mx-auto w-full max-w-md rounded-[24px] border border-border bg-white p-6 shadow-sm sm:p-9">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-violet"><ArrowLeft className="h-4 w-4"/> Back to home</Link>
      <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-violet">Workspace login</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Welcome back</h1>
      <p className="mt-3 text-sm leading-relaxed text-text-secondary">Use your business email and password to access your workspace.</p>
      <LoginForm/>
      <div className="mt-6 border-t border-border pt-5 text-center text-sm leading-relaxed text-text-secondary">Don&apos;t have an account? <Link href={whatsappLink} target="_blank" rel="noopener noreferrer" className="font-semibold text-violet hover:underline">Get in touch to set up your business.</Link></div><p className="mt-5 text-center text-xs text-text-secondary">Managing the platform? <Link href="/admin/login" className="font-semibold text-violet hover:underline">Platform admin login</Link></p>
    </div>
  </div>;
}
