import type { NextRequest } from "next/server";
import { checkout } from "@/lib/inventory-core";
import { inventoryEndpoint } from "@/lib/inventory-server";
export function POST(request: NextRequest) { return inventoryEndpoint(request, checkout); }
