"use client";

import type { Product } from "@/types/product";
import type { Sale } from "@/types/sale";
import { historicalProfit } from "@/lib/profit-core";

export interface StockValuation {
  totalCostValue: number;
  totalRetailValue: number;
  totalUnits: number;
}

export function computeStockValuation(products: Product[]): StockValuation {
  return products.reduce(
    (acc, p) => ({
      totalCostValue: acc.totalCostValue + p.stock * p.costPrice,
      totalRetailValue: acc.totalRetailValue + p.stock * p.sellingPrice,
      totalUnits: acc.totalUnits + p.stock,
    }),
    { totalCostValue: 0, totalRetailValue: 0, totalUnits: 0 }
  );
}

export function computeProfitSummary(sales: Sale[]) {
  return historicalProfit(sales);
}

export interface BestSellerRow {
  productId: string;
  name: string;
  unitsSold: number;
  revenue: number;
}

export function computeBestSellers(sales: Sale[], topN = 8): BestSellerRow[] {
  const map = new Map<string, BestSellerRow>();

  for (const sale of sales) {
    for (const item of sale.items) {
      const existing = map.get(item.productId);
      if (existing) {
        existing.unitsSold += item.qty;
        existing.revenue += item.lineTotal;
      } else {
        map.set(item.productId, {
          productId: item.productId,
          name: item.name,
          unitsSold: item.qty,
          revenue: item.lineTotal,
        });
      }
    }
  }

  return Array.from(map.values())
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, topN);
}

export type ReportDateRange = "today" | "week" | "month" | "all";

export function filterSalesByRange(sales: Sale[], range: ReportDateRange): Sale[] {
  if (range === "all") return sales;

  const now = new Date();
  const start = new Date(now);

  if (range === "today") {
    start.setHours(0, 0, 0, 0);
  } else if (range === "week") {
    start.setDate(now.getDate() - now.getDay());
    start.setHours(0, 0, 0, 0);
  } else if (range === "month") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  }

  return sales.filter((s) => {
    const date = s.createdAt?.toDate ? s.createdAt.toDate() : null;
    return date ? date >= start : false;
  });
}
