"use client";
import { useEffect,useMemo,useState } from "react";
import Link from "next/link";
import { AlertTriangle,ArrowRight,Package,PackageX,Plus,ShoppingCart,Truck,CheckCircle2,History,BarChart3 } from "lucide-react";
import { Card,CardHeader,CardTitle } from "@/components/ui/Card";
import { PageHeading,Metric,EmptyState } from "@/components/ui/WorkspaceUI";
import { ProductThumbnail } from "@/components/ui/ProductThumbnail";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StockMovementRow } from "@/components/molecules/StockMovementRow";
import { useAuth } from "@/components/providers/AuthProvider";
import { onProductsSnapshot } from "@/lib/products";
import { onRecentMovementsSnapshot } from "@/lib/movements";
import { onSalesSnapshot } from "@/lib/sales";
import { getStockStatus,type Product } from "@/types/product";
import type { StockMovement } from "@/types/movement";
import type { Sale } from "@/types/sale";
import { formatNaira,formatNumber } from "@/lib/format";

export default function DashboardHomePage(){
  const {appUser,isOwner,businessId,business}=useAuth();
  const [products,setProducts]=useState<Product[]>([]),[movements,setMovements]=useState<StockMovement[]>([]),[sales,setSales]=useState<Sale[]>([]);
  const [catalogueReady,setCatalogueReady]=useState(false),[salesReady,setSalesReady]=useState(false);
  useEffect(()=>{if(!businessId)return;return onProductsSnapshot(businessId,p=>{setProducts(p);setCatalogueReady(true);});},[businessId]);
  useEffect(()=>{if(!isOwner||!businessId)return;return onRecentMovementsSnapshot(businessId,8,setMovements);},[isOwner,businessId]);
  useEffect(()=>{if(!businessId)return;return onSalesSnapshot(businessId,8,s=>{setSales(s);setSalesReady(true);});},[businessId]);
  const stats=useMemo(()=>{
    const low=products.filter(p=>getStockStatus(p)==="low-stock"),out=products.filter(p=>getStockStatus(p)==="out-of-stock");
    const healthy=products.length-low.length-out.length;
    const start=new Date();start.setHours(0,0,0,0);
    const today=sales.filter(s=>{const date=s.createdAt?.toDate?.();return !!date&&date>=start;});
    return {low,out,healthy,todayTotal:today.reduce((n,s)=>n+s.total,0),todayCount:today.length,units:products.reduce((n,p)=>n+p.stock,0)};
  },[products,sales]);
  const attention=[...stats.out,...stats.low].slice(0,5);
  const portions=[{label:"In stock",n:stats.healthy,cls:"bg-success"},{label:"Low stock",n:stats.low.length,cls:"bg-warning"},{label:"Out of stock",n:stats.out.length,cls:"bg-error"}];
  const name=appUser?.displayName?.split(" ")[0];
  return <div>
    <PageHeading eyebrow={business?.name||"Your workspace"} title={name?"Good to see you, "+name+".":"Your business overview"} description="A current view of your stock, sales and the items that need your attention." action={<span className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 text-xs font-medium text-text-secondary"><span className={"h-2 w-2 rounded-full "+(catalogueReady&&salesReady?"bg-success":"bg-warning")}/>{catalogueReady&&salesReady?"Live inventory":"Loading data"}</span>}/>
    <div className="relative isolate overflow-hidden rounded-[22px] bg-ink p-6 text-white sm:p-8"><div aria-hidden="true" className="biz-grid-backdrop absolute inset-0 -z-10"/><div aria-hidden="true" className="absolute -right-24 -top-40 -z-10 h-96 w-96 rounded-full bg-violet/45 blur-3xl"/><div className="flex flex-wrap items-end justify-between gap-6"><div><p className="text-xs font-semibold uppercase tracking-[.15em] text-violet-100">Daily operations</p><h2 className="mt-3 max-w-lg text-2xl font-semibold leading-tight sm:text-3xl">Ready for your next sale?</h2><p className="mt-3 max-w-lg text-sm leading-relaxed text-white/75">Keep stock movements recorded as you work, so your inventory stays consistent with each transaction.</p></div><Link href="/dashboard/sales" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-ink hover:bg-violet-50"><Plus className="h-4 w-4"/>New sale <ArrowRight className="h-4 w-4"/></Link></div></div>
    <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
      <Metric label="Products" value={catalogueReady?formatNumber(products.length):"—"} detail="Active catalogue" icon={<Package className="h-4 w-4"/>}/>
      <Metric label="Units in stock" value={catalogueReady?formatNumber(stats.units):"—"} detail="Across active products" icon={<Truck className="h-4 w-4"/>}/>
      <Metric label="Needs restocking" value={catalogueReady?formatNumber(stats.low.length+stats.out.length):"—"} detail={stats.low.length+" low · "+stats.out.length+" out"} tone="warning" icon={<AlertTriangle className="h-4 w-4"/>}/>
      <Metric label="Today · recent sales" value={salesReady?formatNaira(stats.todayTotal):"—"} detail={stats.todayCount+" among latest 8 sales"} tone="success" icon={<ShoppingCart className="h-4 w-4"/>}/>
    </div>
    <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <Card><CardHeader><div><CardTitle>Inventory health</CardTitle><p className="mt-1 text-xs text-text-secondary">Stock availability by product</p></div><Link href="/dashboard/products" className="text-xs font-semibold text-violet hover:underline">View products <ArrowRight className="inline h-3.5 w-3.5"/></Link></CardHeader>
        {products.length>0?<><div className="flex h-3 overflow-hidden rounded-full bg-slate-100">{portions.filter(p=>p.n).map(p=><div key={p.label} className={p.cls} style={{width:(100*p.n/products.length)+"%"}}/>)}</div><div className="mt-5 grid grid-cols-3 gap-2">{portions.map(p=><div key={p.label}><div className="flex items-center gap-1.5 text-xs text-text-secondary"><span className={"h-2 w-2 shrink-0 rounded-full "+p.cls}/>{p.label}</div><p className="mt-2 text-2xl font-semibold tabular-nums">{p.n}</p></div>)}</div></>:<p className="rounded-xl bg-slate-50 p-4 text-sm text-text-secondary">{catalogueReady?"Add products to see inventory health.":"Loading catalogue…"}</p>}
        <div className="mt-6 border-t border-border pt-5"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold">Stock attention</h3><span className="text-xs text-text-secondary">{stats.low.length+stats.out.length} products</span></div>{attention.length===0?<div className="mt-4 flex items-center gap-3 rounded-xl bg-success-50 p-4 text-sm text-success"><CheckCircle2 className="h-5 w-5 shrink-0"/>{catalogueReady&&products.length?"All active products are above their reorder threshold.":"No low-stock items to show."}</div>:<div className="mt-2 divide-y divide-border">{attention.map(p=><Link href={"/dashboard/products/"+p.id} key={p.id} className="flex min-w-0 items-center gap-3 py-3 hover:text-violet"><ProductThumbnail product={p} className="h-10 w-10"/><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{p.name}</p><p className="text-xs text-text-secondary">{p.stock} units · threshold {p.reorderThreshold}</p></div><StatusBadge status={getStockStatus(p)}/></Link>)}</div>}</div>
      </Card>
      <div className="space-y-5">
        <Card><CardHeader><div><CardTitle>Quick actions</CardTitle><p className="mt-1 text-xs text-text-secondary">Get straight to work</p></div></CardHeader><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">{[{href:"/dashboard/sales",label:"Record a sale",text:"Open checkout",icon:ShoppingCart},{href:"/dashboard/sales/history",label:"Sales history",text:"Review transactions",icon:History},...(isOwner?[{href:"/dashboard/products/new",label:"Add product",text:"Grow your catalogue",icon:Plus},{href:"/dashboard/purchases",label:"Receive stock",text:"Record supplier delivery",icon:Truck},{href:"/dashboard/reports",label:"Reports",text:"Review performance",icon:BarChart3}]:[])].map(({href,label,text,icon:Icon})=><Link href={href} key={href} className="flex items-center gap-3 rounded-xl border border-border p-3 transition hover:border-violet/35 hover:bg-violet-50"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-violet-50 text-violet"><Icon className="h-5 w-5"/></span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{label}</span><span className="mt-1 block text-xs text-text-secondary">{text}</span></span><ArrowRight className="h-4 w-4 shrink-0 text-text-secondary"/></Link>)}</div></Card>
        <Card><CardHeader><div><CardTitle>Recent activity</CardTitle><p className="mt-1 text-xs text-text-secondary">Latest recorded {isOwner?"stock movements":"sales"}</p></div><History className="h-5 w-5 text-text-secondary"/></CardHeader>{isOwner?(movements.length?movements.map(m=><StockMovementRow key={m.id} movement={m}/>):<EmptyState title="No activity yet" description="Stock transactions will appear here when recorded."/>):(sales.length?<div className="divide-y divide-border">{sales.map(s=><div key={s.id} className="flex items-center justify-between gap-3 py-3 text-sm"><div><p className="font-medium">{s.items.length} product lines</p><p className="mt-1 text-xs text-text-secondary">{s.soldByName}</p></div><p className="font-semibold tabular-nums">{formatNaira(s.total)}</p></div>)}</div>:<EmptyState title="No sales yet" description="Completed sales will appear here."/>)}</Card>
      </div>
    </div>
  </div>;
}
