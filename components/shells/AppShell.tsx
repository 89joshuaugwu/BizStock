"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Package, ShoppingCart, History, Truck, BarChart3, Users, Settings as SettingsIcon, MoreHorizontal, LogOut, ChevronDown, ChevronRight, Plus } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { AlertBell } from "@/components/molecules/AlertBell";
import { useAuth } from "@/components/providers/AuthProvider";
import { logout } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { darkenHex, lightenHex } from "@/lib/color";
import { Modal } from "@/components/ui/Modal";

type NavItem = {href:string;label:string;icon:typeof LayoutDashboard;ownerOnly?:boolean};
const GROUPS:{label:string;items:NavItem[]}[]=[
  {label:"Workspace",items:[{href:"/dashboard",label:"Overview",icon:LayoutDashboard},{href:"/dashboard/products",label:"Products",icon:Package}]},
  {label:"Transactions",items:[{href:"/dashboard/sales",label:"New sale",icon:ShoppingCart},{href:"/dashboard/sales/history",label:"Sales history",icon:History},{href:"/dashboard/purchases",label:"Purchases",icon:Truck,ownerOnly:true},{href:"/dashboard/purchases/history",label:"Purchase history",icon:History,ownerOnly:true}]},
  {label:"Management",items:[{href:"/dashboard/reports",label:"Reports",icon:BarChart3,ownerOnly:true},{href:"/dashboard/staff",label:"Team",icon:Users,ownerOnly:true},{href:"/dashboard/settings",label:"Settings",icon:SettingsIcon,ownerOnly:true}]}
];
export function AppShell({children}:{children:ReactNode}){
  const pathname=usePathname(),router=useRouter();
  const {appUser,business,isOwner}=useAuth();
  const [userMenuOpen,setUserMenuOpen]=useState(false),[moreOpen,setMoreOpen]=useState(false);
  const menu=useRef<HTMLDivElement>(null);
  const groups=GROUPS.map(g=>({...g,items:g.items.filter(i=>!i.ownerOnly||isOwner)})).filter(g=>g.items.length);
  const items=groups.flatMap(g=>g.items);
  const active=items.filter(i=>pathname===i.href||(i.href!=="/dashboard"&&pathname.startsWith(i.href+"/"))).sort((a,b)=>b.href.length-a.href.length)[0];
  const mobileTabs=items.slice(0,4),mobileMore=items.slice(4);
  const initials=(appUser?.displayName||"?").trim().split(/\s+/).slice(0,2).map(s=>s[0]?.toUpperCase()).join("");
  const color=business?.brandColor;
  const brandStyle=color&&/^#[0-9a-fA-F]{6}$/.test(color)?({"--color-violet":color,"--color-violet-dark":darkenHex(color,.18),"--color-violet-50":lightenHex(color,.95),"--color-violet-100":lightenHex(color,.88)} as CSSProperties):undefined;
  useEffect(()=>{const close=(e:MouseEvent)=>{if(menu.current&&!menu.current.contains(e.target as Node))setUserMenuOpen(false);};const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setUserMenuOpen(false);};document.addEventListener("mousedown",close);document.addEventListener("keydown",key);return()=>{document.removeEventListener("mousedown",close);document.removeEventListener("keydown",key);};},[]);
  async function handleLogout(){setUserMenuOpen(false);await logout();router.push("/auth/login");}
  return <div className="min-h-dvh bg-bg" style={brandStyle}>
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-border bg-white lg:flex">
      <Link href="/dashboard" className="flex h-[78px] shrink-0 items-center gap-3 px-6"><Logo size={32}/></Link>
      <div className="mx-4 mb-6 flex items-center gap-3 rounded-xl border border-border bg-slate-50/60 p-3">
        <Logo size={34} showWordmark={false} logoUrl={business?.logoUrl} wordmarkText={business?.name}/>
        <div className="min-w-0"><p className="truncate text-sm font-semibold">{business?.name||"Your business"}</p><p className="mt-0.5 text-xs capitalize text-text-secondary">{appUser?.role||"Member"} workspace</p></div>
      </div>
      <nav aria-label="Workspace navigation" className="flex-1 space-y-6 overflow-y-auto px-4 pb-5 scrollbar-thin">
        {groups.map(g=><div key={g.label}><p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[.13em] text-text-secondary">{g.label}</p><div className="space-y-1">{g.items.map(i=><Link key={i.href} href={i.href} aria-current={active?.href===i.href?"page":undefined} className={cn("flex min-h-10 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",active?.href===i.href?"bg-violet-50 font-semibold text-violet":"text-text-secondary hover:bg-slate-50 hover:text-text-primary")}><i.icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true"/><span className="min-w-0 flex-1">{i.label}</span>{active?.href===i.href&&<span className="h-1.5 w-1.5 rounded-full bg-violet"/>}</Link>)}</div></div>)}
      </nav>
      <div className="border-t border-border p-4"><div className="flex items-center gap-3 rounded-xl px-2 py-2"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-50 text-xs font-semibold text-violet">{initials}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{appUser?.displayName||"Account"}</p><p className="truncate text-xs text-text-secondary">{appUser?.email}</p></div><button type="button" aria-label="Log out" onClick={handleLogout} className="rounded-lg p-2 text-text-secondary hover:bg-error-50 hover:text-error"><LogOut className="h-4 w-4"/></button></div></div>
    </aside>
    <div className="min-w-0 lg:ml-[248px]">
      <header className="sticky top-0 z-20 border-b border-border bg-white/95">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2"><Link href="/dashboard" className="inline-flex min-w-0 max-w-[175px] items-center lg:hidden"><Logo size={30} logoUrl={business?.logoUrl} wordmarkText={business?.name}/></Link><div className="hidden min-w-0 items-center gap-2 text-sm lg:flex"><span className="text-text-secondary">Workspace</span><ChevronRight className="h-4 w-4 text-slate-400"/><span className="truncate font-semibold">{active?.label||"Overview"}</span></div></div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            {active?.href!=="/dashboard/sales"&&<div className="hidden sm:block"><Link href="/dashboard/sales" className="biz-btn"><Plus className="h-4 w-4"/>New sale</Link></div>}
            <AlertBell/>
            <div className="relative" ref={menu}>
              <button type="button" onClick={()=>setUserMenuOpen(v=>!v)} aria-label="Account menu" aria-expanded={userMenuOpen} className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-50"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-100 text-xs font-bold text-violet-dark">{initials}</span><ChevronDown className="hidden h-4 w-4 text-text-secondary sm:block"/></button>
              {userMenuOpen&&<div className="absolute right-0 top-12 z-40 w-64 overflow-hidden rounded-2xl border border-border bg-white p-2 shadow-xl"><div className="border-b border-border px-3 py-3"><p className="truncate text-sm font-semibold">{appUser?.displayName}</p><p className="mt-1 truncate text-xs text-text-secondary">{appUser?.email}</p><span className="mt-2 inline-flex rounded-md bg-violet-50 px-2 py-1 text-xs capitalize text-violet">{appUser?.role}</span></div>{isOwner&&<Link href="/dashboard/settings" onClick={()=>setUserMenuOpen(false)} className="mt-1 flex items-center gap-2 rounded-lg p-3 text-sm hover:bg-slate-50"><SettingsIcon className="h-4 w-4"/>Settings</Link>}<button type="button" onClick={handleLogout} className="mt-1 flex w-full items-center gap-2 rounded-lg p-3 text-left text-sm text-error hover:bg-error-50"><LogOut className="h-4 w-4"/>Log out</button></div>}
            </div>
          </div>
        </div>
      </header>
      <main id="workspace-content" className="mx-auto min-w-0 max-w-[1600px] px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:py-9">{children}</main>
    </div>
    <nav aria-label="Mobile navigation" className="bizstock-mobile-nav fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white shadow-[0_-4px_24px_rgba(25,25,55,.06)] lg:hidden"><div className="grid" style={{gridTemplateColumns:"repeat("+(mobileTabs.length+(mobileMore.length?1:0))+",minmax(0,1fr))"}}>{mobileTabs.map(i=><Link key={i.href} href={i.href} aria-current={active?.href===i.href?"page":undefined} className={cn("flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-center text-[10px] font-medium",active?.href===i.href?"text-violet":"text-text-secondary")}><span className={cn("grid h-8 w-12 place-items-center rounded-xl",active?.href===i.href&&"bg-violet-50")}><i.icon className="h-5 w-5"/></span>{i.label}</Link>)}{mobileMore.length>0&&<button type="button" aria-expanded={moreOpen} onClick={()=>setMoreOpen(true)} className={cn("flex min-h-16 flex-col items-center justify-center gap-1 text-[10px] font-medium",mobileMore.some(i=>i.href===active?.href)?"text-violet":"text-text-secondary")}><MoreHorizontal className="h-5 w-5"/>More</button>}</div></nav>
    <Modal open={moreOpen} onClose={()=>setMoreOpen(false)} title="Workspace menu"><div className="space-y-1">{mobileMore.map(i=><Link key={i.href} href={i.href} onClick={()=>setMoreOpen(false)} aria-current={active?.href===i.href?"page":undefined} className={cn("flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm",active?.href===i.href?"bg-violet-50 text-violet":"hover:bg-slate-50")}><i.icon className="h-5 w-5"/>{i.label}</Link>)}</div></Modal>
  </div>;
}
