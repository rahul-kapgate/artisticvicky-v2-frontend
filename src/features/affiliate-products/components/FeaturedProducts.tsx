import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAffiliateProducts } from "../hooks/useAffiliateProducts";
import { AffiliateDisclosure, ProductCard, ProductSkeleton } from "./ProductCard";

const FILTERS = { page: 0, count: 4, featured: true } as const;

export default function FeaturedProducts() {
  const { data, isPending, isError } = useAffiliateProducts(FILTERS);
  const products = data?.data ?? [];
  // Optional homepage content must not leave an empty section or block courses.
  if (isError || (!isPending && products.length === 0)) return null;

  return (
    <section id="art-supplies" aria-labelledby="featured-supplies-heading" className="overflow-hidden bg-gradient-to-b from-[#10194f] to-[#0b1120] px-4 py-12 text-white sm:px-6 sm:py-16">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
          <div>
            <h2 id="featured-supplies-heading" className="text-2xl font-bold leading-tight sm:text-4xl">Recommended <span className="text-cyan-300">Art Supplies</span></h2>
            <p className="mt-2 text-sm text-gray-300 sm:text-base">Find the right tools to bring your creativity to life.</p>
          </div>
          <Link to="/art-supplies" className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-cyan-400/50 px-3 py-2 text-sm font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/10 focus-visible:outline-2 focus-visible:outline-cyan-300">
            View All <ArrowRight size={16} />
          </Link>
        </div>
        <div className="mb-4"><AffiliateDisclosure /></div>
        <div aria-busy={isPending} className="flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto pb-4 scroll-smooth lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
          {isPending
            ? Array.from({ length: 4 }, (_, i) => <div key={i} className="w-[72vw] max-w-[260px] shrink-0 snap-start sm:w-[230px] lg:w-auto lg:max-w-none"><ProductSkeleton /></div>)
            : products.map(product => <div key={product.id} className="w-[72vw] max-w-[260px] shrink-0 snap-start sm:w-[230px] lg:w-auto lg:max-w-none"><ProductCard key={product.image_url} product={product} /></div>)}
        </div>
      </div>
    </section>
  );
}
