import { useQuery } from "@tanstack/react-query";
import { affiliateProductService } from "../services/affiliateProduct.service";
import type { ProductFilters } from "../types";

export function useAffiliateProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ["affiliate-products", "list", filters],
    queryFn: ({ signal }) => affiliateProductService.products(filters, signal),
    staleTime: 60_000,
  });
}

export function useAffiliateCategories() {
  return useQuery({
    queryKey: ["affiliate-products", "categories"],
    queryFn: ({ signal }) => affiliateProductService.categories(signal),
    staleTime: 60_000,
  });
}
