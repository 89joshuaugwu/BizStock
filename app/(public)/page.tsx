import Link from "next/link";
import { ArrowRight, Bell, LineChart, Package, ShieldCheck, ShoppingCart, CheckCircle2, Truck, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { getWhatsAppLink } from "@/lib/config";
import { getPlatformConfigServer } from "@/lib/platform-config";

const features = [
  { icon: Package, title: "Your entire catalogue", body: "Find products by name or SKU, see stock and prices, and manage your catalogue from one place." },
  { icon: ShoppingCart, title: "A smoother checkout", body: "Build a cart, review quantities, and record a sale. The server checks stock before committing it." },
  { icon: Truck, title: "Purchases and adjustments", body: "Record supplier deliveries and authorised corrections with a traceable stock movement." },
  { icon: Bell, title: "Know when to restock", body: "Set a reorder threshold per product and get in-app low-stock and out-of-stock alerts." },
  { icon: LineChart, title: "Understand performance", body: "Follow sales, inventory valuation and gross profit using saved sale-time costs." },
  { icon: ShieldCheck, title: "A workspace for your team", body: "Give owners and staff the controls they need, with separate business data and role permissions." },
];
const demoProducts = [
  { name: "Rice · 50 kg", sku: "RIC-50", stock: 18, status: "In stock", tone: "text-success bg-success-50", letter: "R", colour: "bg-amber-100 text-amber-800" },
  { name: "Cooking oil · 5 L", sku: "OIL-05", stock: 3, status: "Low stock", tone: "text-warning bg-warning-50", letter: "O", colour: "bg-violet-100 text-violet-dark" },
  { name: "Detergent · 1 kg", sku: "DET-01", stock: 0, status: "Out of stock", tone: "text-error bg-error-50", letter: "D", colour: "bg-slate-100 text-slate-700" },
];

export default async function LandingPage() {
  const config = await getPlatformConfigServer();
  const whatsappLink = getWhatsAppLink(config.whatsappNumber, config.whatsappMessage);
  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-border bg-[#F9F8FD]">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#ede9fe_0%,transparent_55%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[.9fr_1.1fr] lg:gap-12 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-violet/15 bg-violet-50 px-3.5 py-1.5 text-xs font-semibold text-violet-dark"><span className="h-2 w-2 rounded-full bg-violet" /> INVENTORY FOR SMALL BUSINESSES</span>
            <h1 className="mt-6 max-w-xl text-[clamp(2.75rem,6vw,4.6rem)] font-bold leading-[1.04] tracking-[-0.06em] text-text-primary">Make every unit <span className="text-violet">count.</span></h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-text-secondary sm:text-lg">Know what you have, what you sold and what needs restocking. BizStock brings your entire inventory operation into one straightforward workspace.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={whatsappLink} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-violet px-6 text-sm font-semibold text-white shadow-lg shadow-violet/15 transition hover:bg-violet-dark">Set up your business <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/auth/login" className="inline-flex min-h-13 items-center justify-center rounded-xl border border-border bg-white px-6 text-sm font-semibold text-text-primary transition hover:bg-slate-50">Log in to workspace</Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-text-secondary">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-success" /> Browser based</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-success" /> Owner &amp; staff roles</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-success" /> Naira ready</span>
            </div>
          </div>
          <div className="relative min-w-0 rounded-[28px] border border-[#3F345F] bg-ink p-3 shadow-[0_28px_80px_rgba(34,20,68,.22)] sm:p-5"><div className="mb-4 flex items-center justify-between gap-3 px-2 text-xs text-white/80"><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-400"/>Product walkthrough</span><span>Sample workspace</span></div>
            <div className="overflow-hidden rounded-[20px] border border-border bg-white">
              <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-4 sm:px-6"><Logo size={28} /><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-text-secondary">Illustrative preview</span></div>
              <div className="bg-slate-50/70 p-3 sm:p-5">
                <div className="flex items-center justify-between gap-2"><div><p className="text-xs font-semibold text-violet">YOUR WORKSPACE</p><p className="mt-1 text-lg font-bold tracking-tight sm:text-xl">Inventory overview</p></div><span className="rounded-lg bg-white px-2.5 py-2 text-xs font-medium text-text-secondary">Today</span></div>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
                  <div className="rounded-xl border border-border bg-white p-3.5"><Package className="h-4 w-4 text-violet" /><p className="mt-3 text-xs text-text-secondary">Products</p><p className="mt-1 text-2xl font-bold tracking-tight">128</p></div>
                  <div className="rounded-xl border border-border bg-white p-3.5"><ShoppingCart className="h-4 w-4 text-violet" /><p className="mt-3 text-xs text-text-secondary">Sales today</p><p className="mt-1 text-lg font-bold tracking-tight sm:text-2xl">₦84,500</p></div>
                </div>
                <div className="mt-3 rounded-xl border border-border bg-white p-3.5 sm:p-4">
                  <div className="flex items-center justify-between"><p className="text-sm font-semibold">Stock overview</p><span className="text-xs text-text-secondary">Sample items</span></div>
                  <div className="mt-2 divide-y divide-border">
                    {demoProducts.map(p=><div key={p.sku} className="flex min-w-0 items-center gap-2 py-3 sm:gap-3"><div className={"flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-semibold "+p.colour}>{p.letter}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold sm:text-sm">{p.name}</p><p className="text-[10px] text-text-secondary sm:text-xs">{p.sku}</p></div><span className="shrink-0 text-xs font-semibold tabular-nums">{p.stock}</span><span className={"shrink-0 rounded-full px-2 py-1 text-[10px] font-medium "+p.tone}>{p.status}</span></div>)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="border-b border-border bg-white"><div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-border px-5 py-6 sm:grid-cols-4 sm:px-8">{[{label:"Catalogue",icon:Package},{label:"Point of sale",icon:ShoppingCart},{label:"Stock control",icon:Truck},{label:"Business insights",icon:LineChart}].map(({label,icon:Icon})=><div key={label} className="flex flex-col items-center justify-center gap-2 px-2 py-4 text-xs font-semibold text-text-secondary sm:flex-row sm:text-sm"><Icon className="h-5 w-5 text-violet"/>{label}</div>)}</div></div><section id="features" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet">One connected workspace</p><h2 className="mt-3 text-3xl font-bold tracking-[-0.04em] sm:text-4xl">Everything your shop needs to stay organised.</h2><p className="mt-4 leading-relaxed text-text-secondary">Practical tools for daily operations, from the stockroom to the sales counter.</p></div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({icon:Icon,title,body},i)=><div key={title} className={"group rounded-[22px] border border-border p-7 transition hover:-translate-y-0.5 hover:border-violet/30 hover:shadow-md "+(i===0||i===4?"bg-[#F4F0FF]":"bg-white")}><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet"><Icon className="h-5 w-5" /></div><h3 className="mt-5 text-base font-bold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-text-secondary">{body}</p></div>)}
        </div>
      </section>
      <section id="how-it-works" className="border-y border-border bg-[#F8F8FC]"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[.8fr_1.2fr]"><div><p className="biz-kicker">From setup to everyday use</p><h2 className="mt-4 text-4xl font-semibold leading-tight">Start organised. Stay in control.</h2><p className="mt-4 max-w-sm leading-relaxed text-text-secondary">No complicated setup process. Begin with your business and build up your catalogue at your own pace.</p><Link href={whatsappLink} target="_blank" rel="noopener noreferrer" className="biz-btn mt-6">Set up a workspace <ArrowUpRight className="h-4 w-4"/></Link></div><div className="space-y-3">{[{n:"01",title:"Create your workspace",copy:"Contact the platform administrator to provision an owner account."},{n:"02",title:"Add your products",copy:"Enter product names, prices, suppliers and opening stock. Set reorder thresholds."},{n:"03",title:"Record every transaction",copy:"Use the sales and purchase screens, review stock movements and monitor performance."}].map(s=><div key={s.n} className="biz-surface flex items-start gap-4 p-5 sm:p-6"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-50 font-mono text-sm font-semibold text-violet">{s.n}</span><div><h3 className="font-semibold">{s.title}</h3><p className="mt-2 text-sm leading-relaxed text-text-secondary">{s.copy}</p></div></div>)}</div></div></section>
      <section id="faq" className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[.8fr_1.2fr]"><div><p className="biz-kicker">Frequently asked questions</p><h2 className="mt-4 text-3xl font-semibold sm:text-4xl">Everything you need to know.</h2><p className="mt-4 text-sm leading-relaxed text-text-secondary">Have another question? <Link href={whatsappLink} target="_blank" rel="noopener noreferrer" className="font-semibold text-violet">Contact us.</Link></p></div><div className="divide-y divide-border rounded-2xl border border-border bg-white px-5 sm:px-7">{[{q:"Can I use BizStock on my phone?",a:"Yes. The web application is designed for phones, tablets and desktops. You need an internet connection and your assigned business account."},{q:"How do I get an account?",a:"Contact the platform administrator using the Get started link. Your business owner can then create accounts for staff."},{q:"Can staff access every business?",a:"No. Staff work within their assigned business. Owners have additional inventory, reporting and staff management permissions."},{q:"How are stock levels updated?",a:"Sales, purchases and authorised adjustments change stock on the server and create transaction records. The catalogue also supports low-stock alerts."}].map(x=><details key={x.q} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold marker:hidden">{x.q}<span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-violet-50 text-lg text-violet group-open:rotate-45">+</span></summary><p className="mt-3 pr-4 text-sm leading-relaxed text-text-secondary">{x.a}</p></details>)}</div></section>
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-24"><div className="overflow-hidden rounded-[28px] bg-slate-950 px-6 py-12 text-white sm:px-12 sm:py-16"><div className="grid items-center gap-8 md:grid-cols-[1fr_auto]"><div><p className="text-xs font-semibold uppercase tracking-widest text-violet-100">Ready when you are</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Give your business a better way to track stock.</h2><p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300">Contact us to create your business workspace and start adding your products and team.</p></div><Link href={whatsappLink} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-slate-900 hover:bg-violet-50">Get started <ArrowRight className="h-4 w-4" /></Link></div></div></section>
    </div>
  );
}
