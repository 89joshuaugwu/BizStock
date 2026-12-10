import type { Timestamp } from "firebase/firestore";

export interface SaleLineItem {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
  /** Sale-time unit cost; absent on legacy records. */
  unitCost?: number;
  lineTotal: number;
}

export interface Sale {
  id: string;
  businessId: string;
  items: SaleLineItem[];
  total: number;
  soldBy: string;
  soldByName: string;
  createdAt: Timestamp | null;
}

export type SaleInput = Omit<Sale, "id" | "createdAt">;

/** Payload sent from the client SalesScreen to POST /api/sales/checkout */
export interface CheckoutRequest {
  items: Array<{ productId: string; qty: number }>;
}

export interface CheckoutSuccessResponse {
  ok: true;
  saleId: string;
  total: number;
}

export interface CheckoutErrorResponse {
  ok: false;
  error: string;
  productId?: string;
  available?: number;
  requested?: number;
}
