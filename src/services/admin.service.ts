import { api } from '@/services/api';
import type { AdminDashboard, OrderDetail, Product, ProductPage } from '@/shared/types/api';

type ProductWritePayload = {
  name: string;
  description?: string | null;
  sku: string;
  price: string;
  stock: number;
  is_active?: boolean;
  images?: string[];
};

export async function adminListProducts(params: {
  page: number;
  page_size: number;
  is_active?: boolean;
}): Promise<ProductPage> {
  const { data } = await api.get<ProductPage>('/products', { params });
  return data;
}

export async function adminCreateProduct(payload: ProductWritePayload): Promise<Product> {
  const { data } = await api.post<Product>('/products', payload);
  return data;
}

export async function adminUpdateProduct(productId: number, payload: Partial<ProductWritePayload>): Promise<Product> {
  const { data } = await api.patch<Product>(`/products/${productId}`, payload);
  return data;
}

export async function adminUpdateOrderStatus(orderId: string, status: string): Promise<OrderDetail> {
  const { data } = await api.patch<OrderDetail>(`/orders/${orderId}/status`, { status });
  return data;
}

export async function adminUploadProductImage(productId: number, file: File): Promise<Product> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<Product>(`/products/${productId}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function adminGetDashboard(): Promise<AdminDashboard> {
  const { data } = await api.get<AdminDashboard>('/admin/dashboard');
  return data;
}
