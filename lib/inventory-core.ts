/** Pure inventory domain logic and transaction orchestration. No Firebase or UI imports. */
export class InventoryError extends Error {
  status: number;
  constructor(message: string, status = 400) { super(message); this.name = "InventoryError"; this.status = status; }
}
export type RecordData = Record<string, unknown>;
export type Actor = { uid: string; businessId: string; displayName: string; email: string; role: string };
export type Collection = "products" | "sales" | "purchases" | "stockMovements" | "inventoryRequests";
export type Ref = { collection: Collection; id: string };
export interface InventoryTransaction {
  read(ref: Ref): Promise<RecordData | undefined>;
  create(ref: Ref, value: RecordData): void;
  update(ref: Ref, value: RecordData): void;
}
export interface InventoryStore {
  newRef(collection: Collection): Ref;
  transaction<T>(fn: (tx: InventoryTransaction) => Promise<T>): Promise<T>;
  now(): unknown;
}
const ref = (collection: Collection, id: string): Ref => ({ collection, id });
export function object(value: unknown): RecordData {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new InventoryError("Invalid request body.");
  return value as RecordData;
}
export function text(value: unknown, label: string, max = 200): string {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) throw new InventoryError("Invalid " + label + ".");
  return value.trim();
}
export function id(value: unknown): string {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(value)) throw new InventoryError("Invalid document ID.");
  return value;
}
export function units(value: unknown, min = 0): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < min || value > 1_000_000_000) throw new InventoryError("Quantity must be a valid whole number.");
  return value;
}
export function kobo(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1_000_000_000) throw new InventoryError("Invalid monetary amount.");
  const cents = Math.round(value * 100);
  if (!Number.isSafeInteger(cents) || Math.abs(value * 100 - cents) > 0.00005) throw new InventoryError("Prices must have at most two decimal places.");
  return cents;
}
function safeMoney(n: number): number {
  if (!Number.isSafeInteger(n) || n < 0) throw new InventoryError("Amount exceeds supported range.");
  return n;
}
function requireActor(actor: Actor, owner = false) {
  if (typeof actor.businessId !== "string" || !actor.businessId || typeof actor.uid !== "string" || !actor.uid || (actor.role !== "owner" && actor.role !== "staff") || (owner && actor.role !== "owner")) throw new InventoryError("Not authorised.", 403);
}
function product(data: RecordData | undefined, actor: Actor): RecordData {
  if (!data || data.businessId !== actor.businessId || data.archived === true) throw new InventoryError("Product not found.", 404);
  return data;
}
export function aggregateCart(value: unknown): { productId: string; qty: number }[] {
  if (!Array.isArray(value) || !value.length || value.length > 100) throw new InventoryError("Cart must contain 1 to 100 items.");
  const map = new Map<string, number>();
  for (const raw of value) {
    const line = object(raw), productId = id(line.productId), qty = units(line.qty, 1);
    map.set(productId, units((map.get(productId) ?? 0) + qty, 1));
  }
  return [...map].map(([productId, qty]) => ({ productId, qty })).sort((a,b) => a.productId.localeCompare(b.productId));
}
function movement(actor: Actor, p: RecordData, productId: string, type: string, delta: number, unitPrice: number, createdAt: unknown, extra: RecordData = {}) {
  return { businessId: actor.businessId, productId, productName: text(p.name, "product name"), type,
    quantity: Math.abs(delta), delta, unitPrice, totalValue: safeMoney(kobo(unitPrice) * Math.abs(delta)) / 100,
    recordedBy: actor.uid, createdAt, ...extra };
}
function requestRef(actor: Actor, requestId: unknown, kind: string): Ref {
  return ref("inventoryRequests", id(actor.uid) + "_" + kind + "_" + id(requestId));
}
function replay(previous: RecordData | undefined, fingerprint: string, actor: Actor): RecordData | undefined {
  if (!previous) return undefined;
  if (previous.fingerprint !== fingerprint || previous.businessId !== actor.businessId || previous.recordedBy !== actor.uid) throw new InventoryError("Request ID was already used for different data.", 409);
  return object(previous.result);
}
function saveRequest(tx: InventoryTransaction, r: Ref, fingerprint: string, actor: Actor, result: RecordData, at: unknown) {
  tx.create(r, { fingerprint, businessId: actor.businessId, recordedBy: actor.uid, result, createdAt: at });
}
export async function checkout(store: InventoryStore, actor: Actor, raw: unknown) {
  requireActor(actor); const body = object(raw), lines = aggregateCart(body.items);
  const request = requestRef(actor, body.requestId, "sale"), fingerprint = JSON.stringify(lines);
  const sale = store.newRef("sales"), movements = lines.map(() => store.newRef("stockMovements"));
  return store.transaction(async tx => {
    const previous = replay(await tx.read(request), fingerprint, actor);
    if (previous) return { saleId: String(previous.saleId), total: Number(previous.total), productIds: [] as string[] };
    // Read all products before writing anything. Firestore retries the whole transaction on contention.
    const records: (RecordData | undefined)[] = [];
    for (const line of lines) records.push(await tx.read(ref("products", line.productId)));
    const prepared = lines.map((line, i) => {
      const p = product(records[i], actor), stock = units(p.stock), cost = kobo(p.costPrice), price = kobo(p.sellingPrice);
      if (stock < line.qty) throw new InventoryError(text(p.name, "product name") + ": only " + stock + " available.", 409);
      return { p, remaining: stock - line.qty, item: { ...line, name: text(p.name, "product name"), unitPrice: price / 100, unitCost: cost / 100, lineTotal: safeMoney(price * line.qty) / 100 } };
    });
    const total = safeMoney(prepared.reduce((n, l) => safeMoney(n + Math.round(l.item.lineTotal * 100)), 0)) / 100;
    const at = store.now();
    prepared.forEach(({ p, item, remaining }, i) => {
      tx.update(ref("products", item.productId), { stock: remaining, updatedAt: at });
      tx.create(movements[i], movement(actor, p, item.productId, "sale", -item.qty, item.unitPrice, at, { saleId: sale.id }));
    });
    tx.create(sale, { businessId: actor.businessId, items: prepared.map(l => l.item), total, soldBy: actor.uid, soldByName: actor.displayName || actor.email || actor.uid, createdAt: at });
    saveRequest(tx, request, fingerprint, actor, { saleId: sale.id, total }, at);
    return { saleId: sale.id, total, productIds: lines.map(l => l.productId) };
  });
}
export async function purchase(store: InventoryStore, actor: Actor, raw: unknown) {
  requireActor(actor, true); const b = object(raw), productId = id(b.productId), quantity = units(b.quantity, 1), cost = kobo(b.costPrice), supplier = text(b.supplier, "supplier");
  const request = requestRef(actor, b.requestId, "purchase"), fingerprint = JSON.stringify({productId,quantity,cost,supplier});
  const purchaseRef = store.newRef("purchases"), movementRef = store.newRef("stockMovements"), productRef = ref("products", productId);
  const totalCost = safeMoney(cost * quantity) / 100;
  return store.transaction(async tx => {
    const previous = replay(await tx.read(request), fingerprint, actor);
    if (previous) return { purchaseId: String(previous.purchaseId), totalCost: Number(previous.totalCost), productIds: [] as string[] };
    const p = product(await tx.read(productRef), actor), stock = units(units(p.stock) + quantity), at = store.now();
    // Latest configured purchase cost; not FIFO or weighted-average accounting.
    tx.update(productRef, { stock, costPrice: cost / 100, supplier, updatedAt: at });
    tx.create(purchaseRef, { businessId: actor.businessId, productId, productName: text(p.name, "product name"), quantity, costPrice: cost / 100, totalCost, supplier, recordedBy: actor.uid, recordedByName: actor.displayName || actor.email || actor.uid, createdAt: at });
    tx.create(movementRef, movement(actor, p, productId, "purchase", quantity, cost / 100, at, { purchaseId: purchaseRef.id }));
    saveRequest(tx, request, fingerprint, actor, { purchaseId: purchaseRef.id, totalCost }, at);
    return { purchaseId: purchaseRef.id, totalCost, productIds: [productId] };
  });
}
function metadata(b: RecordData) {
  const imageUrl = b.imageUrl === null ? null : text(b.imageUrl, "image URL", 2000);
  if (imageUrl !== null) { try { const url = new URL(imageUrl); if (url.protocol !== "https:") throw Error(); } catch { throw new InventoryError("Image URL must use HTTPS."); } }
  return { name: text(b.name, "name"), sku: text(b.sku, "SKU"), category: text(b.category, "category"), supplier: text(b.supplier, "supplier"), costPrice: kobo(b.costPrice) / 100, sellingPrice: kobo(b.sellingPrice) / 100, reorderThreshold: units(b.reorderThreshold), imageUrl };
}
export async function createProduct(store: InventoryStore, actor: Actor, raw: unknown) {
  requireActor(actor, true); const b = object(raw), fields = metadata(b), stock = units(b.stock);
  const request = requestRef(actor, b.requestId, "product"), fingerprint = JSON.stringify({fields,stock});
  const p = store.newRef("products"), m = store.newRef("stockMovements");
  return store.transaction(async tx => {
    const previous = replay(await tx.read(request), fingerprint, actor);
    if (previous) return { productId: String(previous.productId), productIds: [] as string[] };
    const at = store.now();
    tx.create(p, { ...fields, stock, archived: false, businessId: actor.businessId, createdAt: at, updatedAt: at });
    if (stock) tx.create(m, movement(actor, fields, p.id, "opening", stock, fields.costPrice, at, { reason: "Opening stock" }));
    saveRequest(tx, request, fingerprint, actor, { productId: p.id }, at);
    return { productId: p.id, productIds: [p.id] };
  });
}
export async function editProduct(store: InventoryStore, actor: Actor, raw: unknown) {
  requireActor(actor, true); const b = object(raw), productId = id(b.productId), fields = metadata(b);
  if (Object.prototype.hasOwnProperty.call(b, "stock") || Object.prototype.hasOwnProperty.call(b,"businessId")) throw new InventoryError("Stock and tenant cannot be edited here.");
  return store.transaction(async tx => { const p = ref("products",productId); product(await tx.read(p),actor); tx.update(p,{...fields,updatedAt:store.now()}); return {productId}; });
}
export async function archiveProduct(store: InventoryStore, actor: Actor, raw: unknown) {
  requireActor(actor,true); const productId = id(object(raw).productId);
  return store.transaction(async tx => { const r = ref("products",productId), p = await tx.read(r); if (!p || p.businessId !== actor.businessId) throw new InventoryError("Product not found.",404); if(p.archived === true) return {productId}; if(units(p.stock) !== 0) throw new InventoryError("Adjust or sell remaining stock before archiving.",409); tx.update(r,{archived:true,updatedAt:store.now()}); return {productId}; });
}
export async function adjustInventory(store: InventoryStore, actor: Actor, raw: unknown) {
  requireActor(actor,true); const b=object(raw), productId=id(b.productId), quantity=units(b.quantity,1), reason=text(b.reason,"adjustment reason",500);
  if (b.direction !== "in" && b.direction !== "out") throw new InventoryError("Invalid adjustment direction.");
  const delta = b.direction === "in" ? quantity : -quantity;
  const request=requestRef(actor,b.requestId,"adjust"), fingerprint=JSON.stringify({productId,delta,reason}), m=store.newRef("stockMovements"), r=ref("products",productId);
  return store.transaction(async tx=>{
    const previous=replay(await tx.read(request),fingerprint,actor); if(previous) return {newStock:Number(previous.newStock),productIds:[] as string[]};
    const p=product(await tx.read(r),actor), next=units(p.stock)+delta;
    if(next<0) throw new InventoryError("Adjustment exceeds available stock.",409);
    const newStock=units(next), at=store.now();
    tx.update(r,{stock:newStock,updatedAt:at}); tx.create(m,movement(actor,p,productId,"adjustment",delta,kobo(p.costPrice)/100,at,{reason}));
    saveRequest(tx,request,fingerprint,actor,{newStock},at); return {newStock,productIds:[productId]};
  });
}
