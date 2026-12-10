import Link from "next/link";
import { OwnerOnlyGuard } from "@/components/shells/OwnerOnlyGuard";
import { ProductForm } from "@/components/organisms/ProductForm";
import { PageHeading,GuidePanel } from "@/components/ui/WorkspaceUI";
export default function NewProductPage(){
  return <OwnerOnlyGuard><div><PageHeading eyebrow="Inventory · Catalogue" title="Add a product" description="Create a product record with its prices, supplier and opening stock." backHref="/dashboard/products" backLabel="All products"/><div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_310px]"><ProductForm/><GuidePanel label="Inventory guide" title="Start with accurate stock." description="Add the quantity you actually have on hand. Opening stock is recorded in your stock history."><p><strong>SKU:</strong> Use a recognisable code to make products easier to find.</p><p><strong>Reorder threshold:</strong> Set the point at which you want to receive a low-stock alert.</p><p><strong>Prices:</strong> Enter cost and selling prices in naira.</p><Link href="/dashboard/products" className="font-semibold text-violet hover:underline">Browse your catalogue</Link></GuidePanel></div></div></OwnerOnlyGuard>;
}
