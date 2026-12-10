"use client";
import { auth } from "@/lib/firebase";
const pending = new Map<string, string>();
export async function inventoryRequest<T>(path: string, method: string, payload: object, idempotent = false): Promise<T> {
  const user = auth.currentUser;
  if (!user) throw new Error("Please log in first.");
  const token = await user.getIdToken();
  const key = "bizstock:pending:" + user.uid + ":" + method + ":" + path + ":" + JSON.stringify(payload);
  let requestId: string | undefined;
  if (idempotent) {
    requestId = pending.get(key);
    try { requestId ??= sessionStorage.getItem(key) ?? undefined; } catch { /* storage unavailable */ }
    requestId ??= crypto.randomUUID();
    pending.set(key, requestId);
    try { sessionStorage.setItem(key, requestId); } catch { /* in-memory fallback */ }
  }
  const response = await fetch(path, { method, headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify(requestId ? {...payload,requestId} : payload) });
  const data = await response.json();
  if (response.ok && data.ok && requestId && pending.get(key) === requestId) {
    pending.delete(key);
    try { if (sessionStorage.getItem(key) === requestId) sessionStorage.removeItem(key); } catch { /* storage unavailable */ }
  }
  if (!response.ok || !data.ok) throw new Error(data.error ?? "Request failed. Retry the same input if the outcome is unknown.");
  return data as T;
}
