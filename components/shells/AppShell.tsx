"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  History,
  Truck,
  BarChart3,
  Users,
  Settings as SettingsIcon,
  MoreHorizontal,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { AlertBell } from "@/components/molecules/AlertBell";
import { useAuth } from "@/components/providers/AuthProvider";
import { logout } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { darkenHex, lightenHex } from "@/lib/color";
import { Modal } from "@/components/ui/Modal";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  ownerOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/products", label: "Products", icon: Package },
  { href: "/dashboard/sales", label: "New Sale", icon: ShoppingCart },
  { href: "/dashboard/sales/history", label: "Sales History", icon: History },
  { href: "/dashboard/purchases", label: "Purchases", icon: Truck, ownerOnly: true },
  { href: "/dashboard/purchases/history", label: "Purchase History", icon: History, ownerOnly: true },
  { href: "/dashboard/reports", label: "Reports", icon: BarChart3, ownerOnly: true },
  { href: "/dashboard/staff", label: "Staff", icon: Users, ownerOnly: true },
  { href: "/dashboard/settings", label: "Settings", icon: SettingsIcon, ownerOnly: true },
];

const MOBILE_TAB_COUNT = 4;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { appUser, business, isOwner } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const items = NAV_ITEMS.filter((item) => !item.ownerOnly || isOwner);
  const mobileTabs = items.slice(0, MOBILE_TAB_COUNT);
  const mobileMore = items.slice(MOBILE_TAB_COUNT);

  function isActive(href: string) {
    const match = items.filter(item => pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"))).sort((a,b)=>b.href.length-a.href.length)[0];
    return match?.href === href;
  }

  async function handleLogout() {
    await logout();
    router.push("/auth/login");
  }

  // Per-business branding: when the owner has set a brandColor (Settings
  // → Branding), override the Violet CSS variables for this whole
  // subtree. Every `bg-violet`, `text-violet`, etc. utility compiles to
  // `var(--color-violet)`, so overriding the variable on this wrapper is
  // enough to re-theme the entire dashboard without touching any
  // individual component. Falls back to the default Violet brand
  // (defined in app/globals.css) when no brandColor is set.
  const brandStyle = business?.brandColor
    ? ({
        "--color-violet": business.brandColor,
        "--color-violet-dark": darkenHex(business.brandColor, 0.15),
        "--color-violet-50": lightenHex(business.brandColor, 0.95),
        "--color-violet-100": lightenHex(business.brandColor, 0.88),
      } as CSSProperties)
    : undefined;

  return (
    <div className="min-h-screen bg-bg" style={brandStyle}>
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-border bg-white/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-5">
            <Link href="/dashboard" className="max-w-[180px] truncate sm:max-w-[280px]">
              <Logo size={28} logoUrl={business?.logoUrl} wordmarkText={business?.name} />
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <AlertBell />
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((o) => !o)} aria-label="Account menu" aria-expanded={userMenuOpen}
                className="flex h-11 items-center gap-2 rounded-lg px-2 hover:bg-slate-100"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-sm font-semibold text-violet-dark">
                  {appUser?.displayName?.[0]?.toUpperCase() ?? "?"}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-sm font-medium text-text-primary">{appUser?.displayName}</p>
                  <p className="text-xs capitalize text-text-secondary">{appUser?.role}</p>
                </div>
                <ChevronDown className="hidden h-4 w-4 text-text-secondary sm:block" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-12 w-48 rounded-xl border border-border bg-white py-1.5 shadow-lg">
                  <div className="border-b border-border px-3 pb-2">
                    <p className="truncate text-sm font-medium text-text-primary">{appUser?.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-error hover:bg-error-50"
                  >
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-border bg-white p-4 lg:block"><p className="mb-4 px-3 pt-2 text-[10px] font-semibold uppercase tracking-[0.17em] text-text-secondary">Workspace</p>
          <nav aria-label="Workspace navigation" className="space-y-1.5">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "bg-violet-50 font-semibold text-violet shadow-[inset_3px_0_0_var(--color-violet)]"
                    : "text-text-secondary hover:bg-slate-100 hover:text-text-primary"
                )}
              >
                <item.icon className="h-4.5 w-4.5" />
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        {/* Page content */}
        <main className="min-w-0 flex-1 px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:py-8"><div className="mx-auto w-full max-w-[1440px]">{children}</div></main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav aria-label="Mobile workspace navigation" className="bizstock-mobile-nav fixed inset-x-0 bottom-0 z-20 border-t border-border bg-white shadow-[0_-6px_20px_rgba(15,23,42,0.06)] lg:hidden">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${mobileMore.length ? MOBILE_TAB_COUNT + 1 : mobileTabs.length}, 1fr)` }}>
          {mobileTabs.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-1 px-1 py-2 text-center text-[10px] font-semibold",
                isActive(item.href) ? "bg-violet-50 text-violet" : "text-text-secondary"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
          {mobileMore.length > 0 && (
            <button
              onClick={() => setMoreOpen(true)}
              aria-expanded={moreOpen} className="flex min-h-16 flex-col items-center justify-center gap-1 py-2 text-[10px] font-semibold text-text-secondary"
            >
              <MoreHorizontal className="h-5 w-5" />
              More
            </button>
          )}
        </div>
      </nav>

      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="More">
        <div className="space-y-1">
          {mobileMore.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMoreOpen(false)}
              className={cn(
                "flex h-12 items-center gap-3 rounded-lg px-3 text-sm font-medium",
                isActive(item.href) ? "bg-violet-50 text-violet" : "text-text-primary hover:bg-slate-100"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
        </div>
      </Modal>
    </div>
  );
}
