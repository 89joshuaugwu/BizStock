import type { NextRequest } from "next/server";
import { createProduct, editProduct, archiveProduct } from "@/lib/inventory-core";
import { inventoryEndpoint } from "@/lib/inventory-server";
export function POST(request: NextRequest) { return inventoryEndpoint(request, createProduct); }
export function PATCH(request: NextRequest) { return inventoryEndpoint(request, editProduct); }
export function DELETE(request: NextRequest) { return inventoryEndpoint(request, archiveProduct); }
