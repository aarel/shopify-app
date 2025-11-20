import { useEffect, useMemo, useState } from 'react';

interface Order {
  id: number;
  shopify_id: string;
  total_price: number;
  customer_email: string;
  created_at: string;
}

const resolveApiBaseUrl = (): string => {
  if (process.env.NEXT_PUBLIC_API_BASE_URL) {
    return process.env.NEXT_PUBLIC_API_BASE_URL.replace(/\/$/, '');
  }

  // In dev, Next runs on 3000 and backend on 5000; prefer backend port unless overridden.
  if (typeof window !== 'undefined') {
    const { protocol, hostname, port } = window.location;
    const normalizedPort = port && port !== '3000' ? port : '5000';
    return `${protocol}//${hostname}:${normalizedPort}`;
  }

  return 'http://localhost:5000';
};

export default function Dashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const apiBaseUrl = useMemo(resolveApiBaseUrl, []);

  useEffect(() => {
    const controller = new AbortController();
    const fetchOrders = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/export`, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Export request failed with status ${response.status}`);
        }
        const data = await response.json();
        setOrders(Array.isArray(data) ? data : []);
        setError(null);
      } catch (err) {
        if ((err as any)?.name === 'AbortError') return;
        console.error('Failed to fetch orders:', err);
        setError('Unable to load orders. Please try again later.');
        setOrders([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();

    return () => {
      controller.abort();
    };
  }, [apiBaseUrl]);

  const totalRevenue = orders.reduce((sum, order) => sum + (order.total_price || 0), 0);
  const avgOrderValue = orders.length ? totalRevenue / orders.length : 0;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <div className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-3xl font-bold mb-6">Operations Dashboard</h1>
        {isLoading && <p className="text-gray-500">Loading order data…</p>}
        {error && <p className="text-red-600">{error}</p>}
        {!isLoading && !error && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="rounded-xl border border-green-100 bg-white p-6 shadow-sm">
                <h2 className="text-sm uppercase text-gray-500">Total Orders</h2>
                <p className="text-2xl font-semibold text-green-700">{orders.length}</p>
              </div>
              <div className="rounded-xl border border-green-100 bg-white p-6 shadow-sm">
                <h2 className="text-sm uppercase text-gray-500">Total Revenue</h2>
                <p className="text-2xl font-semibold text-green-700">${totalRevenue.toFixed(2)}</p>
              </div>
              <div className="rounded-xl border border-green-100 bg-white p-6 shadow-sm">
                <h2 className="text-sm uppercase text-gray-500">Average Order</h2>
                <p className="text-2xl font-semibold text-green-700">${avgOrderValue.toFixed(2)}</p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-4 py-3">Shopify ID</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Placed</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b last:border-b-0">
                      <td className="px-4 py-3 font-mono text-sm text-gray-700">{order.shopify_id}</td>
                      <td className="px-4 py-3 text-gray-700">{order.customer_email || '—'}</td>
                      <td className="px-4 py-3 text-gray-700">${(order.total_price || 0).toFixed(2)}</td>
                      <td className="px-4 py-3 text-gray-500">
                        {order.created_at ? new Date(order.created_at).toLocaleString() : '—'}
                      </td>
                    </tr>
                  ))}
                  {!orders.length && (
                    <tr>
                      <td className="px-4 py-6 text-center text-gray-500" colSpan={4}>
                        No orders ingested yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
