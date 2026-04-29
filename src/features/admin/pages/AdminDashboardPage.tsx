import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { adminGetDashboard } from '@/services/admin.service';
import { EmptyState } from '@/shared/components/EmptyState';
import { Card } from '@/shared/ui/Card';
import { Loader } from '@/shared/ui/Loader';
import { getApiErrorMessage } from '@/shared/utils/errors';

export function AdminDashboardPage() {
  const query = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminGetDashboard,
    refetchInterval: 30_000,
  });

  if (query.isPending) {
    return (
      <div className="flex justify-center py-16">
        <Loader />
      </div>
    );
  }

  if (query.isError || !query.data) {
    return (
      <EmptyState
        title="Could not load the dashboard"
        description={getApiErrorMessage(query.error)}
      />
    );
  }

  const data = query.data;
  const statusChartData = [
    { name: 'pending', value: data.orders_by_status.pending },
    { name: 'paid', value: data.orders_by_status.paid },
    { name: 'shipped', value: data.orders_by_status.shipped },
    { name: 'cancelled', value: data.orders_by_status.cancelled },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Total revenue</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{data.total_revenue}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Total orders</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{data.total_orders}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Total users</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{data.total_users}</p>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Orders by status</h2>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#4f46e5" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Top products</h2>
          <ul className="mt-4 space-y-2">
            {data.top_products.map((product) => (
              <li key={product.product_id} className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-800">
                <span className="text-sm text-zinc-700 dark:text-zinc-200">{product.name}</span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{product.sales}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Recent orders</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-left text-zinc-500 dark:border-zinc-800">
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_orders.map((order) => (
                  <tr key={order.id} className="border-b border-zinc-100 dark:border-zinc-900">
                    <td className="py-2 pr-3 text-zinc-600">{order.id.slice(0, 8)}...</td>
                    <td className="py-2 pr-3">{order.status}</td>
                    <td className="py-2 pr-3">{order.currency} {order.total_amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
