"use client";

import { PageHeading,Metric,EmptyState } from "@/components/ui/WorkspaceUI";
import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Package, TrendingUp, Wallet, BarChart3 } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { FullPageSpinner } from "@/components/ui/Spinner";
import { useAuth } from "@/components/providers/AuthProvider";
import { onProductsSnapshot } from "@/lib/products";
import { onSalesSnapshot } from "@/lib/sales";
import {
  computeBestSellers,
  computeProfitSummary,
  computeStockValuation,
  filterSalesByRange,
  type ReportDateRange,
} from "@/lib/reports";
import { formatNaira, formatNumber } from "@/lib/format";
import type { Product } from "@/types/product";
import type { Sale } from "@/types/sale";

const RANGE_OPTIONS: { value: ReportDateRange; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "all", label: "All loaded sales" },
];

export function ReportsDashboard() {
  const { businessId } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<ReportDateRange>("month");

  useEffect(() => {
    if (!businessId) return;

    let productsLoaded = false;
    let salesLoaded = false;

    const unsubProducts = onProductsSnapshot(businessId, (data) => {
      setProducts(data);
      productsLoaded = true;
      if (salesLoaded) setLoading(false);
    });
    // Bounded to the last 500 sales to keep report reads predictable on
    // the Spark plan — plenty for a small business's rolling reporting.
    const unsubSales = onSalesSnapshot(businessId, 500, (data) => {
      setSales(data);
      salesLoaded = true;
      if (productsLoaded) setLoading(false);
    });

    return () => {
      unsubProducts();
      unsubSales();
    };
  }, [businessId]);

  const rangedSales = useMemo(() => filterSalesByRange(sales, range), [sales, range]);

  const valuation = useMemo(() => computeStockValuation(products), [products]);
  const profit = useMemo(() => computeProfitSummary(rangedSales), [rangedSales]);
  const bestSellers = useMemo(() => computeBestSellers(rangedSales), [rangedSales]);

  if (loading) return <FullPageSpinner />;

  return (
    <div>
      <PageHeading eyebrow="Management · Business insights" title="Reports & analytics" description="Track stock value and sales performance using recorded transactions. Reports cover up to 500 recent sales."/>
      <div className="biz-surface mb-5 flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5"><div><p className="font-semibold">Reporting period</p><p className="mt-1 text-xs text-text-secondary">Stock value reflects current stock, independently of the period.</p></div><div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">{RANGE_OPTIONS.map(r=><button key={r.value} type="button" aria-pressed={range===r.value} onClick={()=>setRange(r.value)} className={"rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors "+(range===r.value?"bg-white text-violet shadow-sm":"text-text-secondary hover:text-text-primary")}>{r.label}</button>)}</div></div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4"><Metric label="Recorded revenue" value={formatNaira(profit.revenue)} detail={formatNumber(rangedSales.length)+" completed sales"} tone="success" icon={<Wallet className="h-4 w-4"/>}/><Metric label="Gross profit" value={profit.profit===null?"Unavailable":formatNaira(profit.profit)} detail={profit.marginPct===null?profit.missingCostLines+" sale lines lack saved cost":profit.marginPct.toFixed(1)+"% gross margin"} icon={<TrendingUp className="h-4 w-4"/>}/><Metric label="Stock value at cost" value={formatNaira(valuation.totalCostValue)} detail={"Retail value "+formatNaira(valuation.totalRetailValue)} icon={<Package className="h-4 w-4"/>}/><Metric label="Units sold" value={formatNumber(rangedSales.reduce((n,s)=>n+s.items.reduce((x,i)=>x+i.qty,0),0))} detail={formatNumber(valuation.totalUnits)+" units currently in stock"} icon={<BarChart3 className="h-4 w-4"/>}/></div>
      {profit.missingCostLines>0&&<p className="mt-4 rounded-xl border border-warning/20 bg-warning-50 p-4 text-sm leading-relaxed text-warning">Some older sales lack sale-time cost snapshots. Gross profit is unavailable for this period rather than estimated using current product costs.</p>}
      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"><Card>
        <CardHeader>
          <div><CardTitle>Best sellers by quantity</CardTitle><p className="mt-1 text-xs text-text-secondary">Top products in the selected period</p></div>
        </CardHeader>
        {bestSellers.length === 0 ? (
          <EmptyState title="No sales in this period" description="Choose another period or record a sale to see product performance."/>
        ) : (
          <div className="h-80 min-w-0 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bestSellers} layout="vertical" margin={{ left: 8, right: 16 }}>
                <CartesianGrid horizontal={false} stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 12, fill: "#64748B" }} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={105}
                  tick={{ fontSize: 12, fill: "#0F172A" }}
                  tickFormatter={(v: string) => (v.length > 13 ? `${v.slice(0, 13)}…` : v)}
                />
                <Tooltip
                  formatter={(value, key) => {
                    const numeric = typeof value === "number" ? value : Number(value ?? 0);
                    return [key === "unitsSold" ? `${numeric} units` : formatNaira(numeric), key === "unitsSold" ? "Sold" : "Revenue"];
                  }}
                  contentStyle={{ borderRadius: 8, borderColor: "#E2E8F0", fontSize: 13 }}
                />
                <Bar dataKey="unitsSold" fill="var(--color-violet)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card><div className="space-y-5"><Card><CardHeader><div><CardTitle>Product performance</CardTitle><p className="mt-1 text-xs text-text-secondary">Ranked by units sold</p></div></CardHeader>{bestSellers.length?<div className="divide-y divide-border">{bestSellers.map((p,i)=><div key={i} className="flex items-center gap-3 py-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-violet-50 text-xs font-semibold text-violet">{i+1}</span><div className="min-w-0 flex-1"><p className="break-words text-sm font-semibold">{p.name}</p><p className="mt-1 text-xs text-text-secondary">{p.unitsSold} units</p></div><span className="shrink-0 text-sm font-semibold tabular-nums">{formatNaira(p.revenue)}</span></div>)}</div>:<EmptyState title="No product rankings" description="Sales data is needed to rank products."/>}</Card><Card><CardTitle>About these figures</CardTitle><p className="mt-3 text-sm leading-relaxed text-text-secondary">Gross profit uses recorded sale-time costs. It excludes operating expenses and taxes. Stock valuation uses current configured product costs and is not a FIFO or weighted-average valuation.</p></Card></div></div>
    </div>
  );
}
