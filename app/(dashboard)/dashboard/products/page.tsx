"use client";

import { PageHeading } from "@/components/ui/WorkspaceUI";
import { useEffect, useState } from "react";
import { ProductManagementTable } from "@/components/organisms/ProductManagementTable";
import { useAuth } from "@/components/providers/AuthProvider";
import { onProductsSnapshot } from "@/lib/products";
import type { Product } from "@/types/product";

export default function ProductsPage() {
  const { isOwner, businessId } = useAuth();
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
      <PageHeading eyebrow="Inventory · Catalogue" title="Products" description={isOwner?"Manage your catalogue, prices and stock levels.":"Browse your business catalogue and available stock."}/>
      <ProductManagementTable products={products} loading={loading} canEdit={isOwner} />
    </div>
  );
}
