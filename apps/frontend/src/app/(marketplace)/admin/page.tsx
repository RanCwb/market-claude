'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Users, Store, Package, ShoppingBag, DollarSign, TrendingUp } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

const STATUS_MAP: Record<string, { label: string; variant: any }> = {
  PENDING: { label: 'Pendente', variant: 'warning' },
  CONFIRMED: { label: 'Confirmado', variant: 'default' },
  DELIVERED: { label: 'Entregue', variant: 'success' },
  CANCELLED: { label: 'Cancelado', variant: 'destructive' },
};

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.get('/admin/stats').then((r) => r.data),
  });

  if (isLoading) {
    return (
      <div>
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      </div>
    );
  }

  const stats = data?.stats;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Platform Overview</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {[
          { icon: Users, label: 'Usuários', value: stats?.totalUsers, color: 'text-blue-600', bg: 'bg-blue-50' },
          { icon: Store, label: 'Lojas', value: stats?.totalStores, color: 'text-purple-600', bg: 'bg-purple-50' },
          { icon: Store, label: 'Lojas Ativas', value: stats?.activeStores, color: 'text-green-600', bg: 'bg-green-50' },
          { icon: Store, label: 'Pendentes', value: stats?.pendingStores, color: 'text-orange-600', bg: 'bg-orange-50' },
          { icon: Package, label: 'Produtos', value: stats?.totalProducts, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { icon: ShoppingBag, label: 'Pedidos', value: stats?.totalOrders, color: 'text-pink-600', bg: 'bg-pink-50' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value ?? 0}</p>
              <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue */}
      <Card className="mb-6">
        <CardContent className="p-6 flex items-center gap-6">
          <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center">
            <DollarSign className="h-7 w-7 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Receita Total da Plataforma</p>
            <p className="text-3xl font-bold text-gray-900">{formatCurrency(Number(stats?.totalRevenue || 0))}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent orders */}
        <Card>
          <CardHeader>
            <CardTitle>Pedidos Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data?.recentOrders?.map((order: any) => (
                <div key={order.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{order.customer.name}</p>
                    <p className="text-xs text-gray-500">{order.store.name} · {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={STATUS_MAP[order.status]?.variant || 'default'}>
                      {STATUS_MAP[order.status]?.label || order.status}
                    </Badge>
                    <span className="text-sm font-semibold">{formatCurrency(Number(order.total))}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent users */}
        <Card>
          <CardHeader>
            <CardTitle>Usuários Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data?.recentUsers?.map((user: any) => (
                <div key={user.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-primary-700 font-semibold text-sm">{user.name.charAt(0)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                  <Badge variant={user.role === 'STORE_OWNER' ? 'secondary' : user.role === 'SUPER_ADMIN' ? 'destructive' : 'outline'}>
                    {user.role.replace('_', ' ')}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
