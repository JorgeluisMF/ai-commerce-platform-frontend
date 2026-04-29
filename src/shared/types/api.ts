export type ApiErrorPayload = {
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  /** legacy flat shape */
  code?: string;
  message?: string;
};

export type UserPublic = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type TokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string | null;
  refresh_expires_in?: number | null;
};

export type Product = {
  id: number;
  name: string;
  description: string | null;
  sku: string;
  price: string;
  stock: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  images: string[];
  average_rating: number;
  reviews_count: number;
};

export type ProductPage = {
  items: Product[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
};

export type SemanticSearchResult = {
  product: Product;
  score: number;
};

export type SemanticSearchResponse = {
  query: string;
  limit: number;
  items: SemanticSearchResult[];
  meta: { total: number; page: number; page_size: number; pages: number };
};

export type CartLine = {
  id: string;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price_snapshot: string;
  line_subtotal: string;
};

export type CartResponse = {
  items: CartLine[];
  subtotal: string;
};

export type CheckoutResponse = {
  order_id: string;
  status: string;
  currency: string;
  total_amount: string;
  items: OrderLine[];
  created_at: string;
};

export type OrderLine = {
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: string;
  line_total: string;
};

export type OrderListItem = {
  id: string;
  status: string;
  currency: string;
  total_amount: string;
  created_at: string;
};

export type OrderDetail = {
  id: string;
  status: string;
  currency: string;
  total_amount: string;
  created_at: string;
  items: OrderLine[];
};

export type OrdersPageResponse = {
  items: OrderListItem[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
};

export type RAGCitation = {
  product_id: number;
  sku: string;
  name: string;
  score: number;
};

export type RAGAnswerResponse = {
  question: string;
  answer: string;
  citations: RAGCitation[];
  sources?: RAGCitation[];
  used_context_chars: number;
  total_candidates: number;
  used_candidates: number;
  low_confidence: boolean;
};

export type Review = {
  id: string;
  user_id: string;
  product_id: number;
  rating: number;
  comment: string;
  created_at: string;
};

export type AdminDashboard = {
  total_users: number;
  total_orders: number;
  total_revenue: string;
  orders_by_status: {
    pending: number;
    paid: number;
    shipped: number;
    cancelled: number;
  };
  top_products: Array<{
    product_id: number;
    name: string;
    sales: number;
  }>;
  recent_orders: Array<{
    id: string;
    user_id: string;
    status: string;
    total_amount: string;
    currency: string;
    created_at: string;
  }>;
};
