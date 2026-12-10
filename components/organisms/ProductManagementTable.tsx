"use client";

import { Metric,EmptyState } from "@/components/ui/WorkspaceUI";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, Package, AlertTriangle, PackageX } from "lucide-react";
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
  const [sort,setSort]=useState("name");
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter(Boolean));
    return Array.from(set).sort();
  }, [products]);

  const filtered = useMemo(() => {
    const rows=products.filter((p) => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = !category || p.category === category;
      return matchesSearch && matchesCategory && (!stockStatus || getStockStatus(p) === stockStatus);
    });
    return rows.sort((a,b)=>sort==="stock"?a.stock-b.stock:sort==="price"?b.sellingPrice-a.sellingPrice:a.name.localeCompare(b.name));
  }, [products, search, category, stockStatus,sort]);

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
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3"><Metric label="Active products" value={loading?"—":products.length} icon={<Package className="h-4 w-4"/>}/><Metric label="Low stock" value={loading?"—":products.filter(p=>getStockStatus(p)==="low-stock").length} tone="warning" icon={<AlertTriangle className="h-4 w-4"/>}/><Metric label="Out of stock" value={loading?"—":products.filter(p=>getStockStatus(p)==="out-of-stock").length} tone="error" icon={<PackageX className="h-4 w-4"/>}/></div><div className="biz-surface mb-4 p-4 sm:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold">Product catalogue</p><p className="mt-1 text-xs text-text-secondary">{products.length} active products · {products.filter(p=>getStockStatus(p)==="low-stock").length} low · {products.filter(p=>p.stock===0).length} out of stock</p></div><button type="button" onClick={()=>{setSearch("");setCategory("");setStockStatus("");setSort("name");}} className="text-xs font-semibold text-violet hover:underline">Reset filters</button></div><div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="grid flex-1 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(120px,160px)_minmax(120px,160px)]">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
            <Input
              aria-label="Search products" placeholder="Search by name or SKU"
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
          <Link href="/dashboard/products/new" className="biz-btn"><Plus className="h-4 w-4"/> Add product</Link>
        )}
      </div><div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3"><p className="text-xs font-medium text-text-secondary">{filtered.length} matching products</p><div className="w-40"><Select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)} options={[{value:"name",label:"Name A–Z"},{value:"stock",label:"Lowest stock"},{value:"price",label:"Highest price"}]}/></div></div></div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 w-full animate-pulse rounded-lg bg-slate-200/60" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="biz-surface"><EmptyState title={products.length?"No matching products":"Your catalogue is empty"} description={products.length?"Change or reset the filters to find your products.":canEdit?"Add your first product to start tracking inventory.":"Ask your business owner to add products."} action={!products.length&&canEdit?<Link href="/dashboard/products/new" className="biz-btn">Add product</Link>:undefined}/></div>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-[18px] border border-border bg-white xl:block">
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

          <div className="grid gap-3 sm:grid-cols-2 xl:hidden">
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

