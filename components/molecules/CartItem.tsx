"use client";

import { Minus, Plus, X } from "lucide-react";
import { formatNaira } from "@/lib/format";

export interface CartLine {
  productId: string;
  name: string;
  sku: string;
  unitPrice: number;
  qty: number;
  availableStock: number;
}

interface CartItemProps {
  line: CartLine;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  onRemove: (productId: string) => void;
}

export function CartItem({ line, onIncrement, onDecrement, onRemove }: CartItemProps) {
  const lineTotal = line.qty * line.unitPrice;
  const atMax = line.qty >= line.availableStock;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border py-3 last:border-0">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-text-primary">{line.name}</p>
        <p className="mt-1 text-xs text-text-secondary">{line.sku} · {formatNaira(line.unitPrice)} / unit</p>
      </div>

      <div className="flex items-center justify-self-end gap-1 rounded-lg border border-border">
        <button
          onClick={() => onDecrement(line.productId)}
          aria-label={`Decrease quantity of ${line.name}`}
          className="flex h-9 w-9 items-center justify-center text-text-secondary hover:text-violet"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-6 text-center text-sm tabular-nums text-text-primary">{line.qty}</span>
        <button
          onClick={() => onIncrement(line.productId)}
          disabled={atMax}
          aria-label={`Increase quantity of ${line.name}`}
          className="flex h-9 w-9 items-center justify-center text-text-secondary hover:text-violet disabled:opacity-30"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="text-sm font-semibold tabular-nums text-text-primary">
        {formatNaira(lineTotal)}
      </p>

      <button
        onClick={() => onRemove(line.productId)}
        aria-label={`Remove ${line.name} from cart`}
        className="justify-self-end rounded-lg p-2 text-text-secondary hover:bg-error-50 hover:text-error"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
