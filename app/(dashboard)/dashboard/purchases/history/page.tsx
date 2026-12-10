"use client";

import Link from "next/link";
import { Truck, Package, Wallet, Search } from "lucide-react";
import { PageHeading, Metric, EmptyState } from "@/components/ui/WorkspaceUI";
import { Input } from "@/components/ui/Input";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { OwnerOnlyGuard } from "@/components/shells/OwnerOnlyGuard";
import { useAuth } from "@/components/providers/AuthProvider";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { onPurchasesSnapshot } from "@/lib/purchases";
import { formatNaira } from "@/lib/format";
import type { Purchase } from "@/types/purchase";

export default function PurchaseHistoryPage() {
  const { businessId } = useAuth();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,setSearch]=useState("");
  const filtered=purchases.filter(p=>[p.productName,p.productId,p.supplier,p.recordedByName].some(v=>String(v??"").toLowerCase().includes(search.trim().toLowerCase())));

  useEffect(() => {
    if (!businessId) return;
    const unsub = onPurchasesSnapshot(businessId, 100, (data) => {
      setPurchases(data);
      setLoading(false);
    });
    return () => unsub();
  }, [businessId]);

  const columns: DataTableColumn<Purchase>[] = [
    {
      key: "date",
      header: "Date",
      sortValue: (p) => p.createdAt?.toMillis?.() ?? 0,
      render: (p) => (p.createdAt?.toDate ? format(p.createdAt.toDate(), "d MMM yyyy, h:mm a") : "—"),
    },
    {
      key: "product",
      header: "Product",
      sortValue: (p) => p.productName ?? "",
      render: (p) => p.productName ?? p.productId,
    },
    { key: "quantity", header: "Qty", numeric: true, sortValue: (p) => p.quantity, render: (p) => p.quantity },
    {
      key: "costPrice",
      header: "Unit cost",
      numeric: true,
      sortValue: (p) => p.costPrice,
      render: (p) => formatNaira(p.costPrice),
    },
    {
      key: "totalCost",
      header: "Total",
      numeric: true,
      sortValue: (p) => p.totalCost,
      render: (p) => formatNaira(p.totalCost),
    },
    { key: "supplier", header: "Supplier", sortValue: (p) => p.supplier, render: (p) => p.supplier, hideOnMobile: true },
    { key: "recordedBy", header: "Recorded by", render: (p) => p.recordedByName, hideOnMobile: true },
  ];

  return (
    <OwnerOnlyGuard>
      <div>
        <PageHeading eyebrow="Transactions · Supplier register" title="Purchase history" description="Review the latest 100 recorded purchases and their supplier costs." action={<Link href="/dashboard/purchases" className="biz-btn"><Truck className="h-4 w-4"/>Record purchase</Link>}/>
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3"><Metric label="Matching purchases" value={loading?"—":filtered.length} icon={<Truck className="h-4 w-4"/>}/><Metric label="Units received" value={loading?"—":filtered.reduce((n,p)=>n+p.quantity,0)} icon={<Package className="h-4 w-4"/>}/><Metric label="Total recorded cost" value={loading?"—":formatNaira(filtered.reduce((n,p)=>n+p.totalCost,0))} icon={<Wallet className="h-4 w-4"/>}/></div>
        <div className="biz-surface mb-4 flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5"><div><h2 className="font-semibold">Purchase register</h2><p className="mt-1 text-xs text-text-secondary">{filtered.length} matching records · latest 100 loaded</p></div><div className="relative w-full sm:w-80"><Search className="pointer-events-none absolute left-3 top-4 h-4 w-4 text-text-secondary"/><Input aria-label="Search purchases" className="pl-9" placeholder="Search product or supplier" value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(p) => p.id}
          loading={loading}
          mobileCardTitle={(p) => p.productName ?? p.productId}
          emptyState={<EmptyState title={purchases.length?"No matching purchases":"No purchases recorded yet"} description={purchases.length?"Try another search term.":"Stock received from suppliers will appear here."} action={!purchases.length?<Link href="/dashboard/purchases" className="biz-btn">Record purchase</Link>:undefined}/>}
        />
      </div>
    </OwnerOnlyGuard>
  );
}
