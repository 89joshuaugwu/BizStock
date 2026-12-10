import { Timestamp, type Firestore } from "firebase-admin/firestore";
import type { InventoryStore, Ref } from "./inventory-core";
/** Firestore adapter: one transaction for each inventory operation. */
export function firebaseInventoryStore(db: Firestore): InventoryStore {
  const doc = (r: Ref) => db.collection(r.collection).doc(r.id);
  return {
    newRef(collection) { return {collection, id: db.collection(collection).doc().id}; },
    now: () => Timestamp.now(),
    transaction: fn => db.runTransaction(tx => fn({
      async read(r) { const snap = await tx.get(doc(r)); return snap.exists ? snap.data() : undefined; },
      create(r,value) { tx.create(doc(r),value); },
      update(r,value) { tx.update(doc(r),value); },
    })),
  };
}
