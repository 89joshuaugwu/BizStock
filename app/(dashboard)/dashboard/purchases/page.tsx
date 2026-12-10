"use client";

import Link from "next/link";
import { PageHeading, GuidePanel, EmptyState } from "@/components/ui/WorkspaceUI";
import { useEffect, useState } from "react";
import { OwnerOnlyGuard } from "@/components/shells/OwnerOnlyGuard";
import { useAuth } from "@/components/providers/AuthProvider";
import { PurchaseForm } from "@/components/organisms/PurchaseForm";
import { onProductsSnapshot } from "@/lib/products";
import type { Product } from "@/types/product";

export default function PurchasesPage() {
  const { businessId } = useAuth();
  const [loaded,setLoaded]=useState(false);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!businessId) return;
    const unsub = onProductsSnapshot(businessId, data=>{setProducts(data);setLoaded(true);});
    return () => unsub();
  }, [businessId]);

  return (
    <OwnerOnlyGuard>
      <div>
        <PageHeading eyebrow="Transactions · Stock received" title="Record purchase" description="Record a supplier delivery and update your inventory together." action={<Link href="/dashboard/purchases/history" className="biz-btn-secondary">Purchase history</Link>}/>
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          {!loaded?<div role="status" className="biz-surface p-8 text-sm text-text-secondary">Loading products…</div>:products.length===0?<div className="biz-surface"><EmptyState title="Add a product first" description="Your catalogue needs a product before you can record a supplier delivery." action={<Link href="/dashboard/products/new" className="biz-btn">Add product</Link>}/></div>:<PurchaseForm products={products}/>}
          <GuidePanel label="Purchase guide" title="Record stock as it arrives." description="A purchase increases available stock and records the supplier, quantity and unit cost in your purchase and stock histories."><p><strong>Quantity:</strong> Count the actual received units.</p><p><strong>Unit cost:</strong> The latest recorded purchase price becomes the configured cost for future sales.</p><p>Past sale-time cost snapshots are not changed.</p></GuidePanel>
        </div>
      </div>
    </OwnerOnlyGuard>
  );
}
