import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search, ShoppingBag, X } from "lucide-react";
import { useAffiliateCategories, useAffiliateProducts } from "@/features/affiliate-products/hooks/useAffiliateProducts";
import { AffiliateDisclosure, ProductCard, ProductSkeleton } from "@/features/affiliate-products/components/ProductCard";
import { affiliateError } from "@/features/affiliate-products/services/affiliateProduct.service";

const PAGE_SIZE = 12;
const button = "inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-cyan-300 disabled:cursor-not-allowed disabled:opacity-40";

export default function ArtSupplies() {
  const [page, setPage] = useState(0);
  const [categoryId, setCategoryId] = useState("");
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const categories = useAffiliateCategories();
  const products = useAffiliateProducts({
    page,
    count: PAGE_SIZE,
    ...(categoryId ? { category_id: categoryId } : {}),
    ...(search ? { search } : {}),
  });
  const rows = products.data?.data ?? [];
  const pagination = products.data?.pagination;
  const totalPages = pagination?.totalPages ?? 0;
  const filtered = !!(categoryId || search);

  useEffect(() => {
    if (pagination && page >= Math.max(1, pagination.totalPages)) setPage(Math.max(0, pagination.totalPages - 1));
  }, [page, pagination]);

  const clear = () => { setInput(""); setSearch(""); setCategoryId(""); setPage(0); };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0f2c] via-[#10194f] to-[#0b1120] text-white">
      <section aria-labelledby="supplies-heading" className="mx-auto max-w-7xl px-4 pb-7 pt-28 sm:px-6 sm:pb-9 sm:pt-32">
        <div className="mx-auto max-w-2xl text-center">
          <h1 id="supplies-heading" className="text-4xl font-bold tracking-tight sm:text-5xl">Art <span className="text-cyan-300">Supplies</span></h1>
          <p className="mt-3 text-base font-medium text-cyan-200 sm:text-lg">Recommended by AV Art Academy</p>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">Discover drawing, painting and sketching essentials for your next creative masterpiece.</p>
          <form className="mx-auto mt-7 flex max-w-xl gap-2" onSubmit={event => { event.preventDefault(); setSearch(input.trim()); setPage(0); }}>
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-3.5 text-slate-400" size={19} />
              <input aria-label="Search art supplies" type="search" value={input} maxLength={100} onChange={e => { setInput(e.target.value); if (!e.target.value) { setSearch(""); setPage(0); } }} placeholder="Search art supplies…" className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-300/30 sm:text-base" />
            </div>
            <button type="submit" className="rounded-xl bg-cyan-400 px-4 text-sm font-semibold text-[#0a0f2c] hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-200">Search</button>
          </form>
        </div>
      </section>

      <section aria-label="Art supplies catalog" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div aria-label="Filter by category" className="flex gap-2 overflow-x-auto pb-3 sm:flex-wrap sm:justify-center sm:overflow-visible">
          <button type="button" onClick={() => { setCategoryId(""); setPage(0); }} aria-pressed={!categoryId} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${!categoryId ? "bg-cyan-300 text-[#0a0f2c]" : "border border-white/15 text-slate-300 hover:bg-white/10"}`}>All products</button>
          {(categories.data ?? []).map(category => (
            <button type="button" key={category.id} aria-pressed={categoryId === category.id} onClick={() => { setCategoryId(category.id); setPage(0); }} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${categoryId === category.id ? "bg-cyan-300 text-[#0a0f2c]" : "border border-white/15 text-slate-300 hover:bg-white/10"}`}>{category.name}</button>
          ))}
          {categories.isPending && <div aria-hidden="true" className="h-9 w-28 shrink-0 animate-pulse rounded-full bg-white/10" />}
        </div>
        {categories.isError && <div role="alert" className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-amber-300/25 bg-amber-300/5 p-3 text-sm text-amber-200">Categories could not be loaded. <button onClick={() => void categories.refetch()} className="underline">Retry</button></div>}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-lg font-semibold">{filtered ? "Filtered products" : "All art supplies"}</h2>
            {pagination && <p className="mt-1 text-xs text-slate-400">{pagination.total} product{pagination.total === 1 ? "" : "s"} found</p>}
          </div>
          {filtered && <button type="button" className={button} onClick={clear}><X size={14} /> Clear filters</button>}
        </div>
        <div className="my-4"><AffiliateDisclosure /></div>

        {products.isPending ? (
          <div aria-busy="true" aria-label="Loading products" className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <ProductSkeleton key={i} />)}</div>
        ) : products.isError ? (
          <div role="alert" className="rounded-2xl border border-rose-400/25 bg-rose-400/5 px-5 py-10 text-center">
            <p className="font-semibold text-rose-200">Art supplies could not be loaded</p><p className="mt-2 text-sm text-slate-300">{affiliateError(products.error)}</p><button className={button + " mt-4"} onClick={() => void products.refetch()}>Try again</button>
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-14 text-center">
            <ShoppingBag size={34} className="text-cyan-300" /><h3 className="text-lg font-semibold">{filtered ? "No matching products" : "No art supplies available yet"}</h3><p className="text-sm text-slate-300">{filtered ? "Try a different search or category." : "Check back soon for our recommended products."}</p>{filtered && <button className={button} onClick={clear}>View all products</button>}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{rows.map(product => <ProductCard key={`${product.id}:${product.image_url}`} product={product} />)}</div>
        )}

        {pagination && pagination.total > 0 && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-sm text-slate-300">
            <span>{page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, pagination.total)} of {pagination.total} products</span>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Previous page" disabled={page === 0 || products.isFetching} className={button} onClick={() => setPage(p => p - 1)}><ChevronLeft size={16} /> Previous</button>
              <span className="whitespace-nowrap">{page + 1} / {Math.max(1, totalPages)}</span>
              <button type="button" aria-label="Next page" disabled={page + 1 >= totalPages || products.isFetching} className={button} onClick={() => setPage(p => p + 1)}>Next <ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
