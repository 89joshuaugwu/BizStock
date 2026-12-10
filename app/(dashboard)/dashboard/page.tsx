"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Package, PackageX, PlusCircle, ShoppingCart, Truck, ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { StockMovementRow } from "@/components/molecules/StockMovementRow";
import { useAuth } from "@/components/providers/AuthProvider";
import { onProductsSnapshot } from "@/lib/products";
import { onRecentMovementsSnapshot } from "@/lib/movements";
import { onSalesSnapshot } from "@/lib/sales";
import { getStockStatus, type Product } from "@/types/product";
import type { StockMovement } from "@/types/movement";
import type { Sale } from "@/types/sale";
import { formatNaira, formatNumber } from "@/lib/format";

export default function DashboardHomePage() {
  const { appUser, isOwner, businessId } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [recentSales, setRecentSales] = useState<Sale[]>([]);

  useEffect(() => {
    if (!businessId) return;
    const unsub = onProductsSnapshot(businessId, setProducts);
    return () => unsub();
  }, [businessId]);

  useEffect(() => {
    if (!isOwner || !businessId) return;
    const unsub = onRecentMovementsSnapshot(businessId, 8, setMovements);
    return () => unsub();
  }, [isOwner, businessId]);

  useEffect(() => {
    if (!businessId) return;
    const unsub = onSalesSnapshot(businessId, 8, setRecentSales);
    return () => unsub();
  }, [businessId]);

  const stats = useMemo(() => {
    const lowStock = products.filter((p) => getStockStatus(p) === "low-stock").length;
    const outOfStock = products.filter((p) => getStockStatus(p) === "out-of-stock").length;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todaySales = recentSales.filter((s) => {
      const date = s.createdAt?.toDate ? s.createdAt.toDate() : null;
      return date ? date >= startOfToday : false;
    });
    const todayTotal = todaySales.reduce((sum, s) => sum + s.total, 0);

    return { totalProducts: products.length, lowStock, outOfStock, todayTotal, todayCount: todaySales.length };
  }, [products, recentSales]);

  return (
    <div>
      <div className="mb-7 rounded-2xl border border-violet/10 bg-[linear-gradient(115deg,var(--color-violet-50),white_75%)] p-5 sm:p-7"><p className="mb-2 text-xs font-semibold uppercase tracking-widest text-violet">Business overview</p>
        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Welcome back{appUser?.displayName ? `, ${appUser.displayName.split(" ")[0]}` : ""}
        </h1>
        <p className="mt-1 text-sm text-text-secondary">Here&apos;s what&apos;s happening in your shop today. Track your stock and daily activity in one place.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total products" value={formatNumber(stats.totalProducts)} icon={Package} hint="Active catalogue" />
        <StatCard
          label="Low stock"
          value={formatNumber(stats.lowStock)}
          tone={stats.lowStock > 0 ? "warning" : "default"}
          icon={AlertTriangle}
        />
        <StatCard
          label="Out of stock"
          value={formatNumber(stats.outOfStock)}
          tone={stats.outOfStock > 0 ? "error" : "default"}
          icon={PackageX}
        />
        <StatCard icon={ShoppingCart} label="Today (recent sales)" value={formatNaira(stats.todayTotal)} hint={stats.todayCount + " of the 8 most recent sales"} />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/dashboard/sales"
          className="flex h-11 items-center gap-2 rounded-lg bg-violet px-4 text-sm font-medium text-white hover:bg-violet-dark"
        >
          <ShoppingCart className="h-4 w-4" /> New Sale
        </Link>
        {isOwner && (
          <>
            <Link
              href="/dashboard/products/new"
              className="flex h-11 items-center gap-2 rounded-lg border border-border bg-white px-4 text-sm font-medium text-text-primary hover:bg-slate-50"
            >
              <PlusCircle className="h-4 w-4" /> Add Product
            </Link>
            <Link
              href="/dashboard/purchases"
              className="flex h-11 items-center gap-2 rounded-lg border border-border bg-white px-4 text-sm font-medium text-text-primary hover:bg-slate-50"
            >
              <Truck className="h-4 w-4" /> Record Purchase
            </Link>
          </>
        )}
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1fr_340px]"><Card>
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
        </CardHeader>
        {isOwner ? (
          movements.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-secondary">No stock activity yet.</p>
          ) : (
            <div>
              {movements.map((m) => (
                <StockMovementRow key={m.id} movement={m} />
              ))}
            </div>
          )
        ) : recentSales.length === 0 ? (
          <p className="py-8 text-center text-sm text-text-secondary">No sales recorded yet.</p>
        ) : (
          <div className="divide-y divide-border">
            {recentSales.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-text-primary">
                  {s.items.length} item{s.items.length !== 1 ? "s" : ""} sold
                </span>
                <span className="tabular-nums font-medium text-text-primary">{formatNaira(s.total)}</span>
              </div>
            ))}
          </div>
        )}
      </Card><Card className="h-fit"><CardHeader><CardTitle>Stock attention</CardTitle><span className="rounded-full bg-violet-50 px-2 py-1 text-xs font-medium text-violet">{stats.lowStock + stats.outOfStock} items</span></CardHeader>{products.filter(p=>getStockStatus(p)!=="in-stock").length === 0 ? <p className="py-6 text-sm text-text-secondary">No low-stock items in your catalogue.</p> : <div className="divide-y divide-border">{products.filter(p=>getStockStatus(p)!=="in-stock").slice(0,5).map(p=><Link href={"/dashboard/products/"+p.id} key={p.id} className="flex items-center justify-between gap-2 py-3 text-sm hover:text-violet"><span className="min-w-0 truncate font-medium">{p.name}</span><span className={p.stock===0?"shrink-0 text-error":"shrink-0 text-warning"}>{p.stock} left</span></Link>)}</div>}<Link href="/dashboard/products" className="mt-4 flex items-center gap-2 text-sm font-semibold text-violet hover:underline">View products <ArrowRight className="h-4 w-4"/></Link></Card></div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  tone = "default",
  icon: Icon,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "warning" | "error";
  icon?: typeof AlertTriangle;
}) {
  const toneClasses = {
    default: "text-text-primary",
    warning: "text-warning",
    error: "text-error",
  }[tone];

  return (
    <Card>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-text-secondary">{label}</span>
        {Icon && <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50"><Icon className={"h-4 w-4 " + (tone==="default"?"text-violet":toneClasses)}/></div>}
      </div>
      <p className={`mt-3 break-words text-2xl font-bold tracking-tight tabular-nums ${toneClasses}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-text-secondary">{hint}</p>}
    </Card>
  );
}
