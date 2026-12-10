"use client";

import { ProductThumbnail } from "@/components/ui/ProductThumbnail";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, CheckCircle2, ShoppingCart, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { CartItem, type CartLine } from "@/components/molecules/CartItem";
import { checkoutSale } from "@/lib/sales";
import { formatNaira } from "@/lib/format";
import { getStockStatus, type Product } from "@/types/product";

export function SalesScreen({ products, loading }: { products: Product[]; loading: boolean }) {
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [category,setCategory]=useState("");
  const [visibleCount,setVisibleCount]=useState(24);
  const categories=Array.from(new Set(products.filter(p=>p.stock>0).map(p=>p.category).filter(Boolean))).sort();
  const [checkingOut, setCheckingOut] = useState(false);
  const [lastSaleTotal, setLastSaleTotal] = useState<number | null>(null);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter(p=>p.stock>0&&(!category||p.category===category)&&(p.name.toLowerCase().includes(term)||p.sku.toLowerCase().includes(term)));
  }, [products, search,category]);

  function addToCart(product: Product) {
    if (checkingOut) return;
    setCart((prev) => {
      const existing = prev.find((l) => l.productId === product.id);
      if (existing) {
        if (existing.qty >= product.stock) {
          toast.error(`Only ${product.stock} of ${product.name} in stock.`);
          return prev;
        }
        return prev.map((l) => (l.productId === product.id ? { ...l, qty: l.qty + 1, availableStock: product.stock } : l));
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          unitPrice: product.sellingPrice,
          qty: 1,
          availableStock: product.stock,
        },
      ];
    });
  }

  function increment(productId: string) {
    if (checkingOut) return;
    const available = products.find(p=>p.id===productId)?.stock ?? 0;
    setCart((prev) =>
      prev.map((l) => {
        if (l.productId !== productId) return l;
        if (l.qty >= available) {
          toast.error("Only " + available + " available.");
          return l;
        }
        return { ...l, qty: l.qty + 1, availableStock: available };
      })
    );
  }

  function decrement(productId: string) {
    if (checkingOut) return;
    setCart((prev) =>
      prev.map((l) => (l.productId === productId ? { ...l, qty: Math.max(1, l.qty - 1) } : l))
    );
  }

  function remove(productId: string) {
    if (checkingOut) return;
    setCart((prev) => prev.filter((l) => l.productId !== productId));
  }

  const cartTotal = cart.reduce((sum, l) => sum + l.qty * l.unitPrice, 0);

  async function handleCheckout() {
    if (cart.length === 0 || checkingOut) return;
    setCheckingOut(true);
    try {
      const result = await checkoutSale({
        items: cart.map((l) => ({ productId: l.productId, qty: l.qty })),
      });
      setLastSaleTotal(result.total);
      toast.success("Sale completed!");
      setCart([]);
      setTimeout(() => setLastSaleTotal(null), 2000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_350px] 2xl:grid-cols-[minmax(0,1fr)_410px]">
      <div className="min-w-0 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-6"><div className="mb-4"><p className="text-xs font-semibold uppercase tracking-widest text-violet">Step 1 · Products</p><h2 className="mt-1 text-lg font-bold">Add items to sale</h2><p className="mt-1 text-sm text-text-secondary">Find an available product by name, SKU or category.</p></div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
          <Input
            placeholder="Search product by name or SKU to add to cart"
            value={search}
            onChange={(e) => {setSearch(e.target.value);setVisibleCount(24);}}
            className="pl-9"
            aria-label="Search available products" disabled={loading || checkingOut}
          />
        </div>

        <div className="mt-4 flex max-w-full flex-wrap gap-2"><button type="button" aria-pressed={!category} onClick={()=>{setCategory("");setVisibleCount(24);}} className={"rounded-lg border border-border px-3 py-2 text-xs font-semibold "+(!category?"bg-violet-50 text-violet":"bg-white text-text-secondary")}>All products</button>{categories.map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>{setCategory(c);setVisibleCount(24);}} className={"rounded-lg border border-border px-3 py-2 text-xs font-semibold "+(category===c?"bg-violet-50 text-violet":"bg-white text-text-secondary")}>{c}</button>)}</div><p className="mt-4 text-xs font-medium text-text-secondary">{filteredProducts.length} available products</p>
        {filteredProducts.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3 2xl:grid-cols-3">
            {filteredProducts.slice(0,visibleCount).map((product) => {
              const status = getStockStatus(product);
              return (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  disabled={checkingOut || (cart.find(l=>l.productId===product.id)?.qty??0)>=product.stock} className="group flex min-w-0 flex-col items-stretch gap-3 rounded-2xl border border-border bg-white p-3 text-left transition hover:border-violet/50 hover:shadow-sm disabled:opacity-50 sm:p-4"
                >
                  <ProductThumbnail product={product} className="h-24 w-full rounded-xl sm:h-28"/><div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold text-text-primary">{product.name}</p>
                    <p className="text-xs text-text-secondary">
                      {product.sku} · {product.stock} in stock
                      {status === "low-stock" && " · Low"}
                    </p>
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2"><p className="break-words text-sm tabular-nums font-semibold text-text-primary">{formatNaira(product.sellingPrice)}</p><span className="flex h-8 min-w-8 items-center justify-center gap-1 rounded-lg bg-violet-50 px-2 text-xs font-semibold text-violet">{cart.find(l=>l.productId===product.id)?.qty??0}<Plus className="h-4 w-4"/></span></div>
                </button>
              );
            })}
          </div>
        )}

        {visibleCount<filteredProducts.length&&<Button variant="secondary" fullWidth className="mt-4" onClick={()=>setVisibleCount(n=>n+24)}>Show more products</Button>}
        {search && filteredProducts.length === 0 && (
          <p className="mt-3 text-sm text-text-secondary">No in-stock products match &ldquo;{search}&rdquo;.</p>
        )}

        {!search && filteredProducts.length===0 && <p className="py-6 text-sm text-text-secondary">{loading?"Loading products…":"There are no in-stock products to sell."}</p>}
      </div>

      {cart.length>0&&<div className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] right-4 z-20 xl:hidden"><a href="#current-cart" className="biz-btn shadow-lg"><ShoppingCart className="h-4 w-4"/>Cart · {cart.reduce((n,l)=>n+l.qty,0)} units</a></div>}
      {/* The inline cart keeps checkout controls reachable without obscuring the catalogue. */}
      <div id="current-cart" className="biz-surface min-w-0 scroll-mt-20 p-4 sm:p-5 xl:sticky xl:top-24">
        <div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-widest text-violet">Step 2 · Checkout</p><h2 className="mt-1 text-lg font-bold">Current cart</h2></div><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet"><ShoppingCart className="h-5 w-5"/></div></div>

        {cart.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-text-secondary">Your cart is empty. Select a product to start a sale.</div>
        ) : (
          <fieldset disabled={checkingOut} className="max-h-[420px] min-w-0 overflow-y-auto scrollbar-thin">
            {cart.map((line) => (
              <CartItem key={line.productId} line={{...line,availableStock:products.find(p=>p.id===line.productId)?.stock ?? 0}} onIncrement={increment} onDecrement={decrement} onRemove={remove} />
            ))}
          </fieldset>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-4">
          <div><span className="text-sm font-medium text-text-primary">Estimated total</span><p className="text-xs text-text-secondary">{cart.reduce((sum,l)=>sum+l.qty,0)} units · final price checked at checkout</p></div>
          <motion.span
            key={cartTotal}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            className="animate-count-up shrink-0 text-xl font-bold tracking-tight tabular-nums text-text-primary"
          >
            {formatNaira(cartTotal)}
          </motion.span>
        </div>

        <Button
          fullWidth
          size="lg"
          className="mt-3"
          disabled={cart.length === 0 || checkingOut}
          loading={checkingOut}
          onClick={handleCheckout}
        >
          Complete Sale
        </Button>

        <AnimatePresence>
          {lastSaleTotal !== null && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 flex items-center gap-2 rounded-lg bg-success-50 px-3 py-2 text-sm font-medium text-success"
            >
              <CheckCircle2 className="h-4 w-4" /> Sale of {formatNaira(lastSaleTotal)} completed
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
