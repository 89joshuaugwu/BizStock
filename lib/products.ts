"use client";
import { collection, doc, getDoc, onSnapshot, orderBy, query, where, type Unsubscribe } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { inventoryRequest } from "@/lib/inventory-client";
import type { Product, ProductInput } from "@/types/product";
const COLLECTION = "products";
export function onProductsSnapshot(businessId: string, callback: (products: Product[]) => void): Unsubscribe {
  const q = query(collection(db, COLLECTION), where("businessId", "==", businessId), orderBy("name", "asc"));
  return onSnapshot(q, snap => callback(snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Product,"id">) })).filter(p => !p.archived)));
}
export function onProductSnapshot(productId: string, callback: (product: Product|null) => void): Unsubscribe {
  return onSnapshot(doc(db,COLLECTION,productId), snap => {
    const p = snap.exists() ? ({id:snap.id,...(snap.data() as Omit<Product,"id">)}) : null;
    callback(p && !p.archived ? p : null);
  }, () => callback(null));
}
export async function getProduct(productId: string): Promise<Product|null> {
  const snap = await getDoc(doc(db,COLLECTION,productId));
  const p = snap.exists() ? ({id:snap.id,...(snap.data() as Omit<Product,"id">)}) : null;
  return p && !p.archived ? p : null;
}
export async function createProduct(input: ProductInput): Promise<string> {
  const {businessId: _businessId, ...fields} = input;
  void _businessId;
  return (await inventoryRequest<{productId:string}>("/api/products","POST",fields,true)).productId;
}
export async function updateProduct(productId: string, updates: Omit<ProductInput,"stock"|"businessId"|"archived">): Promise<void> {
  await inventoryRequest("/api/products","PATCH",{productId,...updates});
}
export async function deleteProduct(productId: string): Promise<void> {
  await inventoryRequest("/api/products","DELETE",{productId});
}
export async function adjustProductStock(productId:string, direction:"in"|"out", quantity:number, reason:string): Promise<number> {
  return (await inventoryRequest<{newStock:number}>("/api/stock/adjust","POST",{productId,direction,quantity,reason},true)).newStock;
}
