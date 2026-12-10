import "server-only";
import { adminDb } from "@/lib/firebase-admin";
import { InventoryError, type InventoryStore } from "@/lib/inventory-core";
import { ApiAuthError, requireUser } from "@/lib/api-auth";
import { NextResponse, type NextRequest } from "next/server";
import { checkStockLevel } from "@/lib/stock";
import { firebaseInventoryStore } from "@/lib/firestore-inventory-store";

export function inventoryStore(): InventoryStore { return firebaseInventoryStore(adminDb()); }
export async function inventoryEndpoint(request: NextRequest, operation: (store: InventoryStore, user: Awaited<ReturnType<typeof requireUser>>, body: unknown) => Promise<Record<string, unknown>>) {
  try {
    const user = await requireUser(request);
    let body: unknown;
    try { body = await request.json(); } catch { throw new InventoryError("Invalid JSON."); }
    const result = await operation(inventoryStore(), user, body);
    const { productIds, ...response } = result;
    if (Array.isArray(productIds)) {
      await Promise.allSettled(productIds.map(async id => {
        const snap = await adminDb().collection("products").doc(id).get();
        const p = snap.data();
        if (p && p.businessId === user.businessId && !p.archived) await checkStockLevel(user.businessId, id, {name: p.name, stock: p.stock, reorderThreshold: p.reorderThreshold});
      })).then(results => results.forEach(r => { if (r.status === "rejected") console.error("Inventory committed; alert failed", r.reason); }));
    }
    return NextResponse.json({ ok: true, ...response });
  } catch (err) {
    if (err instanceof InventoryError || err instanceof ApiAuthError) return NextResponse.json({ok:false,error:err.message},{status:err.status});
    console.error("Inventory operation failed",err);
    return NextResponse.json({ok:false,error:"Inventory request failed. Retry with the same request ID."},{status:500});
  }
}
