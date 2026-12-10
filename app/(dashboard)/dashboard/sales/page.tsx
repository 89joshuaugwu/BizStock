"use client";

import Link from "next/link";
import { PageHeading } from "@/components/ui/WorkspaceUI";
import { useEffect, useState } from "react";
import { SalesScreen } from "@/components/organisms/SalesScreen";
import { useAuth } from "@/components/providers/AuthProvider";
import { onProductsSnapshot } from "@/lib/products";
import type { Product } from "@/types/product";

export default function SalesPage() {
  const { businessId } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!businessId) return;
    const unsub = onProductsSnapshot(businessId, (data) => {
      setProducts(data);
      setLoading(false);
    });
    return () => unsub();
  }, [businessId]);

  return (
    <div>
      <PageHeading eyebrow="Transactions · Point of sale" title="New sale" description="Select products, review the cart and complete the transaction." action={<Link href="/dashboard/sales/history" className="biz-btn-secondary">Sales history</Link>}/>
      <SalesScreen products={products} loading={loading} />
    </div>
  );
}
