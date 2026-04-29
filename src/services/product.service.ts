import { api } from '@/services/api';
import type {
  Product,
  ProductPage,
  SemanticSearchResponse,
} from '@/shared/types/api';

export async function listProducts(params: {
  page: number;
  page_size: number;
  is_active?: boolean;
  search?: string;
}): Promise<ProductPage> {
  const { data } = await api.get<ProductPage>('/products', { params });
  return data;
}

export async function getProduct(id: number): Promise<Product> {
  const { data } = await api.get<Product>(`/products/${id}`);
  return data;
}

export async function semanticSearch(params: {
  q: string;
  limit?: number;
  is_active?: boolean;
}): Promise<SemanticSearchResponse> {
  const { data } = await api.get<SemanticSearchResponse>('/products/search/semantic', {
    params,
  });
  return data;
}
