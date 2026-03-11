'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Package, ShoppingBag, MessageCircle, DollarSign, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const ORDER_STATUS_MAP: Record<string, { label: string; variant: any }> = {
  PENDING: { label: 'Pendente', variant: 'warning' },
  CONFIRMED: { label: 'Confirmado', variant: 'default' },
  PROCESSING: { label: 'Processando', variant: 'default' },
  SHIPPED: { label: 'Enviado', variant: 'secondary' },
  DELIVERED: { label: 'Entregue', variant: 'success' },
  CANCELLED: { label: 'Cancelado', variant: 'destructive' },
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const isStore = user?.role === 'STORE_OWNER' || user?.role === 'STORE_STAFF';

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.get('/stores/dashboard/stats').then((r) => r.data),
    enabled: isStore,
  });

  const { data: myOrders } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => api.get('/orders/my').then((r) => r.data),
    enabled: !isStore,
  });

  if (!isStore) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Meu Painel</h1>
        <div className="grid gap-4">
          {myOrders?.data?.slice(0, 5).map((order: any) => (
            <div key={order.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Pedido #{order.id.slice(-8).toUpperCase()}</p>
                <p className="text-sm text-gray-500">{order.store.name} · {formatDate(order.createdAt)}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={ORDER_STATUS_MAP[order.status]?.variant}>
                  {ORDER_STATUS_MAP[order.status]?.label}
                </Badge>
                <span className="font-semibold text-gray-900">{formatCurrency(Number(order.total))}</span>
              </div>
            </div>
          ))}
          {(!myOrders?.data?.length) && (
            <div className="text-center py-12 text-gray-400">
              <ShoppingBag className="h-12 w-12 mx-auto mb-3" />
              <p>Você ainda não fez nenhum pedido</p>
              <Link href="/marketplace"><Button className="mt-4">Explorar produtos</Button></Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      </div>
    );
  }

  const stats = data?.stats;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard — {data?.store?.name}</h1>
        <Link href="/dashboard/products">
          <Button size="sm">+ Novo Produto</Button>
        </Link>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Package, label: 'Produtos', value: stats?.totalProducts, color: 'text-blue-600', bg: 'bg-blue-50' },
          { icon: ShoppingBag, label: 'Pedidos', value: stats?.totalOrders, color: 'text-purple-600', bg: 'bg-purple-50' },
          { icon: DollarSign, label: 'Receita', value: formatCurrency(Number(stats?.totalRevenue || 0)), color: 'text-green-600', bg: 'bg-green-50' },
          { icon: MessageCircle, label: 'Msgs não lidas', value: stats?.unreadMessages, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value ?? 0}</p>
                </div>
                <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid md:grid-cols-3 gap-4">
        <Link href="/dashboard/products">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-6 flex items-center gap-4">
              <Package className="h-8 w-8 text-blue-600" />
              <div>
                <p className="font-semibold text-gray-900">Gerenciar Produtos</p>
                <p className="text-sm text-gray-500">Adicionar e editar produtos</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/orders">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-6 flex items-center gap-4">
              <ShoppingBag className="h-8 w-8 text-purple-600" />
              <div>
                <p className="font-semibold text-gray-900">Ver Pedidos</p>
                <p className="text-sm text-gray-500">Gerenciar pedidos da loja</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/chat">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-6 flex items-center gap-4">
              <MessageCircle className="h-8 w-8 text-orange-600" />
              <div>
                <p className="font-semibold text-gray-900">Chat com Clientes</p>
                <p className="text-sm text-gray-500">Responder mensagens</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
