import { Package } from "lucide-react";
import type { Product } from "@/types/product";
import { cn } from "@/lib/cn";
export function ProductThumbnail({product,className}:{product:Pick<Product,"imageUrl"|"name">;className?:string}){
  return <span className={cn("relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-violet-50 text-violet",className)}>
    {product.imageUrl ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={product.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
    ):<Package className="h-5 w-5" aria-hidden="true"/>}
  </span>;
}
