"use client";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { adjustProductStock } from "@/lib/products";
import type { Product } from "@/types/product";
export function StockAdjustmentForm({ product }: {product: Product}) {
  const [direction,setDirection] = useState<"in"|"out">("in");
  const [quantity,setQuantity] = useState("");
  const [reason,setReason] = useState("");
  const [saving,setSaving] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault(); if(saving) return;
    const n = Number(quantity);
    if(!Number.isSafeInteger(n) || n<=0 || !reason.trim()) {toast.error("Enter a whole quantity and a reason."); return;}
    setSaving(true);
    try { const stock=await adjustProductStock(product.id,direction,n,reason);toast.success("Adjustment recorded. Stock: "+stock);setQuantity("");setReason(""); }
    catch(e){toast.error(e instanceof Error ? e.message : "Adjustment failed.");}
    finally{setSaving(false);}
  }
  return <form onSubmit={submit} className="mt-6 max-w-2xl space-y-4 rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
    <div className="border-b border-border pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-violet">Inventory control</p><h2 className="mt-2 text-lg font-semibold text-text-primary">Authorised stock adjustment</h2>
    <p className="mt-1 text-sm text-text-secondary">Current stock: {product.stock}. Use purchases for stock received from suppliers. Record a reason for corrections or damaged goods.</p></div>
    <label htmlFor="adjustment-direction" className="block text-sm font-medium">Direction</label>
    <select id="adjustment-direction" value={direction} onChange={e=>setDirection(e.target.value as "in"|"out")} className="h-11 w-full rounded-lg border border-border bg-white px-3 text-sm">
      <option value="in">Increase stock</option><option value="out">Decrease stock</option>
    </select>
    <Input id="adjustment-quantity" label="Quantity" type="number" min={1} step={1} required value={quantity} onChange={e=>setQuantity(e.target.value)} />
    <Input id="adjustment-reason" label="Reason" required maxLength={500} value={reason} onChange={e=>setReason(e.target.value)} />
    <Button type="submit" loading={saving}>Record adjustment</Button>
  </form>;
}
