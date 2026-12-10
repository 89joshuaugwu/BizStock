import "server-only";
import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
export async function getBusinessOwnerUid(businessId: string): Promise<string|null> {
  const snap = await adminDb().collection("users").where("businessId","==",businessId).where("role","==","owner").limit(1).get();
  return snap.empty ? null : snap.docs[0].id;
}
/** Best-effort alert after the stock transaction commits. */
export async function checkStockLevel(businessId:string, productId:string, product:{name:string;stock:number;reorderThreshold:number}):Promise<void> {
  const owner=await getBusinessOwnerUid(businessId);if(!owner)return;
  const type=product.stock===0?"out_of_stock":product.stock<=product.reorderThreshold?"low_stock":null;
  if(!type)return;
  const message=type==="out_of_stock"?product.name+" is now out of stock.":product.name+" is low: "+product.stock+" units left.";
  await adminDb().collection("notifications").doc(owner).collection("items").add({businessId,type,productId,message,read:false,createdAt:Timestamp.now()});
}
