"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ProductRowDesktop, ProductRowMobile } from "@/components/molecules/ProductRow";
import { deleteProduct } from "@/lib/products";
import { getStockStatus, type Product, type StockStatus } from "@/types/product";

interface ProductManagementTableProps {
  products: Product[];
  loading: boolean;
  canEdit: boolean;
}

export function ProductManagementTable({ products, loading, canEdit }: ProductManagementTableProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [stockStatus, setStockStatus] = useState<StockStatus | "">("");
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter(Boolean));
    return Array.from(set).sort();
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = !category || p.category === category;
      return matchesSearch && matchesCategory && (!stockStatus || getStockStatus(p) === stockStatus);
    });
  }, [products, search, category, stockStatus]);

  async function handleConfirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteProduct(toDelete.id);
      toast.success(`${toDelete.name} archived.`);
      setToDelete(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to archive product.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="mb-4 rounded-2xl border border-border bg-white p-4 sm:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-semibold">Product catalogue</p><p className="mt-1 text-xs text-text-secondary">{products.length} active products · {products.filter(p=>getStockStatus(p)==="low-stock").length} low · {products.filter(p=>p.stock===0).length} out of stock</p></div><button type="button" onClick={()=>{setSearch("");setCategory("");setStockStatus("");}} className="text-xs font-semibold text-violet hover:underline">Reset filters</button></div><div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="grid flex-1 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(120px,160px)_minmax(120px,160px)]">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
            <Input
              placeholder="Search by name or SKU"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            options={[{value:"",label:"All categories"},...categories.map((c) => ({ value: c, label: c }))]}
            className="w-full"
          />
          <Select aria-label="Filter by stock" value={stockStatus} onChange={e=>setStockStatus(e.target.value as StockStatus | "")} options={[{value:"",label:"All stock"},{value:"in-stock",label:"In stock"},{value:"low-stock",label:"Low stock"},{value:"out-of-stock",label:"Out of stock"}]}/>
        </div>
        {canEdit && (
          <Link href="/dashboard/products/new">
            <Button className="w-full sm:w-auto">
              <Plus className="h-4 w-4" /> Add Product
            </Button>
          </Link>
        )}
      </div><p className="mt-3 text-xs text-text-secondary">{filtered.length} matching products</p></div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 w-full animate-pulse rounded-lg bg-slate-200/60" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyProductsState hasProducts={products.length > 0} canEdit={canEdit} />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-border bg-white shadow-sm md:block">
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="border-b border-border px-4 py-3 text-left font-semibold text-text-secondary">Name</th>
                  <th className="border-b border-border px-4 py-3 text-left font-semibold text-text-secondary">SKU</th>
                  <th className="border-b border-border px-4 py-3 text-left font-semibold text-text-secondary">Category</th>
                  <th className="border-b border-border px-4 py-3 text-right font-semibold text-text-secondary">Stock</th>
                  <th className="border-b border-border px-4 py-3 text-right font-semibold text-text-secondary">Price</th>
                  <th className="border-b border-border px-4 py-3 text-left font-semibold text-text-secondary">Status</th>
                  {canEdit && <th className="border-b border-border px-4 py-3 text-left font-semibold text-text-secondary">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <ProductRowDesktop key={product.id} product={product} canEdit={canEdit} onDelete={setToDelete} />
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:hidden">
            {filtered.map((product) => (
              <ProductRowMobile key={product.id} product={product} canEdit={canEdit} onDelete={setToDelete} />
            ))}
          </div>
        </>
      )}

      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="Archive product?">
        <p className="text-sm text-text-secondary">
          This hides <span className="font-medium text-text-primary">{toDelete?.name}</span> from
          your active product list. Stock must be zero; historical sales, purchases and movements remain.
        </p>
        <div className="mt-5 flex gap-2">
          <Button variant="secondary" fullWidth onClick={() => setToDelete(null)} disabled={deleting}>
            Cancel
          </Button>
          <Button variant="danger" fullWidth onClick={handleConfirmDelete} loading={deleting}>
            Archive
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function EmptyProductsState({ hasProducts, canEdit }: { hasProducts: boolean; canEdit: boolean }) {
  return (
    <div className="rounded-xl border border-dashed border-border py-16 text-center">
      <p className="font-medium text-text-primary">
        {hasProducts ? "No products match your search" : "No products added yet"}
      </p>
      <p className="mt-1 text-sm text-text-secondary">
        {hasProducts
          ? "Try a different search term or clear the category filter."
          : canEdit
            ? "Add your first product to start tracking stock."
            : "Ask the business owner to add products."}
      </p>
      {!hasProducts && canEdit && (
        <Link href="/dashboard/products/new">
          <Button className="mt-4">
            <Plus className="h-4 w-4" /> Add Product
          </Button>
        </Link>
      )}
    </div>
  );
}
