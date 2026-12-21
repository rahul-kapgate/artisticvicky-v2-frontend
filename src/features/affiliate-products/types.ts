export interface AffiliateCategory {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  sort_order: number;
}

export interface AffiliateProduct {
  id: string;
  name: string;
  description: string;
  image_url: string;
  platform: string;
  category_id: string;
  category: AffiliateCategory;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
}

export interface ProductFilters {
  page: number;
  count: number;
  featured?: boolean;
  category_id?: string;
  search?: string;
}

export interface Pagination {
  page: number;
  count: number;
  total: number;
  totalPages: number;
}

export interface ProductPage {
  data: AffiliateProduct[];
  pagination: Pagination;
}
