import { createBrowserRouter, Navigate } from 'react-router-dom';

import { AdminLayout } from '@/app/layouts/AdminLayout';
import { AdminOnlyLayout } from '@/app/layouts/AdminOnlyLayout';
import { ProtectedLayout } from '@/app/layouts/ProtectedLayout';
import { RootLayout } from '@/app/layouts/RootLayout';
import { AdminDashboardPage } from '@/features/admin/pages/AdminDashboardPage';
import { AdminOrdersPage } from '@/features/admin/pages/AdminOrdersPage';
import { AdminProductsPage } from '@/features/admin/pages/AdminProductsPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { CartPage } from '@/features/cart/pages/CartPage';
import { CheckoutPage } from '@/features/cart/pages/CheckoutPage';
import { OrderDetailPage } from '@/features/orders/pages/OrderDetailPage';
import { OrdersPage } from '@/features/orders/pages/OrdersPage';
import { CatalogPage } from '@/features/products/pages/CatalogPage';
import { ProductDetailPage } from '@/features/products/pages/ProductDetailPage';
import { WishlistPage } from '@/features/products/pages/WishlistPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Navigate to="/products" replace /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'products', element: <CatalogPage /> },
      { path: 'products/:id', element: <ProductDetailPage /> },
      {
        element: <ProtectedLayout />,
        children: [
          { path: 'cart', element: <CartPage /> },
          { path: 'wishlist', element: <WishlistPage /> },
          { path: 'checkout', element: <CheckoutPage /> },
          { path: 'orders', element: <OrdersPage /> },
          { path: 'orders/:id', element: <OrderDetailPage /> },
        ],
      },
    ],
  },
  {
    element: <AdminOnlyLayout />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'products', element: <AdminProductsPage /> },
          { path: 'orders', element: <AdminOrdersPage /> },
        ],
      },
    ],
  },
]);
