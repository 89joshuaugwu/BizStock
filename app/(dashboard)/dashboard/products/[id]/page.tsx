"use client";

import { PageHeading,Metric,EmptyState } from "@/components/ui/WorkspaceUI";
import { ProductThumbnail } from "@/components/ui/ProductThumbnail";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ProductForm } from "@/components/organisms/ProductForm";
import { StockAdjustmentForm } from "@/components/organisms/StockAdjustmentForm";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StockMovementRow } from "@/components/molecules/StockMovementRow";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { FullPageSpinner } from "@/components/ui/Spinner";
import { useAuth } from "@/components/providers/AuthProvider";
import { onProductSnapshot } from "@/lib/products";
import { onProductMovementsSnapshot } from "@/lib/movements";
import { getStockStatus, type Product } from "@/types/product";
import type { StockMovement } from "@/types/movement";
import { formatNaira } from "@/lib/format";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { isOwner, businessId } = useAuth();
  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const [movements, setMovements] = useState<StockMovement[]>([]);

  useEffect(() => {
    const unsub = onProductSnapshot(id, setProduct);
    return () => unsub();
  }, [id]);

  useEffect(() => {
    if (!isOwner || !businessId) return;
    const unsub = onProductMovementsSnapshot(businessId, id, setMovements);
    return () => unsub();
  }, [id, isOwner, businessId]);

  if (product === undefined) return <FullPageSpinner />;

  if (product === null) {
    return (
      <div className="py-16 text-center">
        <p className="font-medium text-text-primary">Product not found</p>
        <Link href="/dashboard/products" className="mt-2 inline-block text-sm text-violet hover:underline">
          Back to products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <PageHeading eyebrow="Inventory · Product details" title={product.name} description={product.sku+" · "+product.category} backHref="/dashboard/products" backLabel="All products" action={<StatusBadge status={getStockStatus(product)}/>}/>
      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4"><div className="biz-surface flex items-center gap-3 p-4"><ProductThumbnail product={product}/><div className="min-w-0"><p className="text-xs text-text-secondary">Product</p><p className="truncate text-sm font-semibold">{product.name}</p></div></div><Metric label="Available stock" value={product.stock+" units"}/><Metric label="Selling price" value={formatNaira(product.sellingPrice)}/><Metric label="Reorder threshold" value={product.reorderThreshold+" units"}/></div>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          {isOwner ? (
            <><ProductForm product={product} /><StockAdjustmentForm product={product} /></>
          ) : (
            <ReadOnlyProductDetails product={product} />
          )}
        </div>

        {isOwner && (
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Stock history</CardTitle>
            </CardHeader>
            {movements.length === 0 ? (
              <EmptyState title="No stock movements" description="Opening stock, sales, purchases and adjustments appear here."/>
            ) : (
              <div className="max-h-[480px] overflow-y-auto scrollbar-thin">
                {movements.map((m) => (
                  <StockMovementRow key={m.id} movement={m} />
                ))}
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}

function ReadOnlyProductDetails({ product }: { product: Product }) {
  const rows: [string, string][] = [
    ["SKU", product.sku],
    ["Category", product.category],
    ["Supplier", product.supplier],
    ["Selling price", formatNaira(product.sellingPrice)],
    ["Stock", `${product.stock} units`],
    ["Reorder threshold", `${product.reorderThreshold} units`],
  ];

  return (
    <Card>
      <dl className="divide-y divide-border">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between py-3 text-sm first:pt-0 last:pb-0">
            <dt className="text-text-secondary">{label}</dt>
            <dd className="font-medium text-text-primary">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
