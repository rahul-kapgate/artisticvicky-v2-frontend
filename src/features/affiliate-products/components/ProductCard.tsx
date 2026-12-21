import { useRef, useState } from "react";
import { ExternalLink, ImageIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { affiliateError, affiliateProductService } from "../services/affiliateProduct.service";
import type { AffiliateProduct } from "../types";

export function ProductCard({ product }: { product: AffiliateProduct }) {
  const [pending, setPending] = useState(false);
  const [imageError, setImageError] = useState(false);
  const inFlight = useRef(false);

  const buy = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    let target: Window | null = null;
    try {
      // Open synchronously during the click so browsers don't block the new tab
      // after the async tracking request. Detach its opener before navigation.
      target = window.open("about:blank", "_blank");
      if (target) {
        target.opener = null;
        target.document.title = "Opening product…";
        const status = target.document.createElement("p");
        status.textContent = "Opening product…";
        target.document.body.append(status);
      }
      const url = await affiliateProductService.purchaseLink(product.id);
      if (target) {
        if (!target.closed) target.location.replace(url);
      } else {
        // Popup-blocking browsers still allow navigation in the current tab.
        window.location.assign(url);
      }
    } catch (error) {
      if (target && !target.closed) target.close();
      toast.error(affiliateError(error));
    } finally {
      setPending(false);
      inFlight.current = false;
    }
  };

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] shadow-lg shadow-black/10 transition-colors hover:border-cyan-400/40 hover:bg-white/[0.08]">
      <div className="relative grid aspect-[4/3] w-full place-items-center overflow-hidden bg-slate-50">
        {product.image_url && !imageError ? (
          <img src={product.image_url} alt={product.name} loading="lazy" decoding="async" className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105 sm:p-4" onError={() => setImageError(true)} />
        ) : (
          <ImageIcon className="size-10 text-slate-400" aria-label="Product image unavailable" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <p className="line-clamp-1 text-xs text-cyan-300">{product.category?.name}</p>
        <h3 className="break-words text-sm font-semibold leading-snug text-white sm:text-base" title={product.name}>{product.name}</h3>
        {product.description && <p className="line-clamp-2 text-xs leading-relaxed text-slate-300 sm:text-sm">{product.description}</p>}
        <button
          type="button"
          disabled={pending}
          onClick={() => void buy()}
          aria-label={`Buy ${product.name} on ${product.platform} (opens merchant website)`}
          className="mt-auto flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-2 py-2 text-center text-xs font-semibold text-white transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 disabled:cursor-wait disabled:opacity-60 sm:text-sm"
        >
          {pending ? <><Loader2 size={14} className="shrink-0 animate-spin" /> Opening…</> : <><span className="min-w-0 break-words">Buy on {product.platform}</span><ExternalLink size={13} className="shrink-0" /></>}
        </button>
      </div>
    </article>
  );
}

export function ProductSkeleton() {
  return <div aria-hidden="true" className="animate-pulse overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05]">
    <div className="aspect-[4/3] bg-white/10" />
    <div className="space-y-3 p-4"><div className="h-3 w-1/2 rounded bg-white/10" /><div className="h-4 w-5/6 rounded bg-white/10" /><div className="h-3 w-full rounded bg-white/10" /><div className="h-10 rounded-lg bg-white/10" /></div>
  </div>;
}

export function AffiliateDisclosure() {
  return <p className="text-xs leading-relaxed text-slate-300">Some product links are affiliate links. AV Art Academy may earn a commission from qualifying purchases.</p>;
}
