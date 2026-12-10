"use client";

import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { inventoryRequest } from "@/lib/inventory-client";
import type { Purchase, RecordPurchaseRequest } from "@/types/purchase";

/** Owner-only per Firestore rules, scoped to the caller's own business. */
export function onPurchasesSnapshot(
  businessId: string,
  count: number,
  callback: (purchases: Purchase[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "purchases"),
    where("businessId", "==", businessId),
    orderBy("createdAt", "desc"),
    limit(count)
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Purchase, "id">) })));
  });
}

/** Calls the server route — same reasoning as checkoutSale(): stock must
 * update in the same transaction as the purchase/movement record, and
 * businessId is derived server-side from the caller's own session. */
export async function recordPurchase(request: RecordPurchaseRequest): Promise<{ purchaseId: string }> {
  return inventoryRequest<{purchaseId:string}>("/api/purchases/record", "POST", request, true);
}
