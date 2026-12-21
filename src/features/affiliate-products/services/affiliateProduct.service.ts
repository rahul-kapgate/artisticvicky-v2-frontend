import axios from "axios";
import { apiClient } from "@/utils/axiosConfig";
import type { AffiliateCategory, Pagination, ProductFilters, ProductPage } from "../types";

const BASE = "/api/affiliate-products";

// These endpoints are public: use the existing API base URL without the
// authenticated client's login/refresh interceptor or access token.
const publicClient = axios.create({
  baseURL: apiClient.defaults.baseURL,
  timeout: 15000,
});

interface Envelope<T> { success: boolean; data: T; message?: string }
interface Page<T> extends Envelope<T[]> { pagination: Pagination }

function unwrap<T extends { success: boolean; message?: string }>(result: T): T {
  if (!result.success) throw new Error(result.message || "Request failed");
  return result;
}

export function affiliateError(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || "Unable to connect. Please try again.";
  }
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export function validatePurchaseUrl(value: unknown): string {
  if (typeof value !== "string") throw new Error("Invalid product link");
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.port) {
    throw new Error("Invalid product link");
  }
  return value; // Keep tracking parameters exactly as returned by the server.
}

export const affiliateProductService = {
  async products(filters: ProductFilters, signal?: AbortSignal): Promise<ProductPage> {
    const { data } = await publicClient.get<Envelope<ProductPage["data"]> & { pagination: Pagination }>(BASE, {
      params: filters, signal,
    });
    const result = unwrap(data);
    return { data: result.data, pagination: result.pagination };
  },
  async categories(signal?: AbortSignal): Promise<AffiliateCategory[]> {
    let page = 0;
    let totalPages = 1;
    const items: AffiliateCategory[] = [];
    do {
      const { data } = await publicClient.get<Page<AffiliateCategory>>(`${BASE}/categories`, {
        params: { page, count: 100 }, signal,
      });
      const result = unwrap(data);
      items.push(...result.data);
      totalPages = result.pagination.totalPages;
      page++;
    } while (page < totalPages);
    return items;
  },
  async purchaseLink(id: string): Promise<string> {
    const { data } = await publicClient.post<Envelope<{ affiliate_url: string }>>(`${BASE}/${encodeURIComponent(id)}/click`);
    return validatePurchaseUrl(unwrap(data).data.affiliate_url);
  },
};
