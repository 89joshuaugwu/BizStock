import type { Timestamp } from "firebase/firestore";

export type MovementType = "purchase" | "sale" | "opening" | "adjustment";

export interface StockMovement {
  id: string;
  businessId: string;
  productId: string;
  productName?: string;
  type: MovementType;
  quantity: number;
  delta?: number;
  reason?: string;
  saleId?: string;
  purchaseId?: string;
  unitPrice: number;
  totalValue: number;
  recordedBy: string;
  createdAt: Timestamp | null;
}

export type StockMovementInput = Omit<StockMovement, "id" | "createdAt" | "productName">;
