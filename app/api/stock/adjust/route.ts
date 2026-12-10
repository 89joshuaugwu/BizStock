import type { NextRequest } from "next/server";
import { adjustInventory } from "@/lib/inventory-core";
import { inventoryEndpoint } from "@/lib/inventory-server";
export function POST(request: NextRequest) { return inventoryEndpoint(request, adjustInventory); }
