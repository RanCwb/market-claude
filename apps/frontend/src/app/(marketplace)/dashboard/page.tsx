'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Package, ShoppingBag, MessageCircle, DollarSign, TrendingUp, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const ORDER_STATUS_MAP: Record<string, { label: string; variant: any }> = {
  PENDING: { label: 'Pendente', variant: 'warning' },
  CONFIRMED: { label: 'Confirmado', variant: 'default' },
  PROCESSING: { label: 'Processando', variant: 'default' },
  SHIPPED: { label: 'Enviado', variant: 'secondary' },
  DELIVERED: { label: 'Entregue', variant: 'success' },
  CANCELLED: { label: 'Cancelado', variant: 'destructive' },
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg p-3 text-xs">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {p.name === 'receita' ? formatCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  );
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

  // Customer view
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
          {!myOrders?.data?.length && (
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
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const stats = data?.stats;
  const charts = data?.charts;
  const tickFormatter = (val: string, idx: number) => idx % 4 === 0 ? val : '';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard — {data?.store?.name}</h1>
        <Link href="/dashboard/products">
          <Button size="sm">+ Novo Produto</Button>
        </Link>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Package,       label: 'Produtos',       value: stats?.totalProducts, color: 'text-blue-600',   bg: 'bg-blue-50' },
          { icon: ShoppingBag,   label: 'Pedidos',        value: stats?.totalOrders,   color: 'text-purple-600', bg: 'bg-purple-50' },
          { icon: DollarSign,    label: 'Receita',        value: formatCurrency(Number(stats?.totalRevenue || 0)), color: 'text-green-600', bg: 'bg-green-50' },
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

      {/* Orders trend */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-600" /> Pedidos & Receita — últimos 30 dias
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={charts?.ordersByDay ?? []} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradPedidos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradReceita" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9ca3af' }} tickFormatter={tickFormatter} />
              <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#9ca3af' }} width={28} allowDecimals={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#9ca3af' }} width={64}
                tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              <Area yAxisId="left" type="monotone" dataKey="pedidos" name="pedidos"
                stroke="#6366f1" strokeWidth={2} fill="url(#gradPedidos)" dot={false} />
              <Area yAxisId="right" type="monotone" dataKey="receita" name="receita"
                stroke="#10b981" strokeWidth={2} fill="url(#gradReceita)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top products + quick links */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top products bar chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-purple-600" /> Produtos Mais Vendidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {charts?.topProducts?.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart
                  data={charts.topProducts}
                  layout="vertical"
                  margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#9ca3af' }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#6b7280' }} width={110}
                    tickFormatter={(v: string) => v.length > 14 ? v.slice(0, 14) + '…' : v} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="vendas" name="vendas" fill="#7c3aed" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-40 text-sm text-gray-400">
                Sem vendas ainda
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick links */}
        <div className="space-y-4">
          {[
            { href: '/dashboard/products', icon: Package, label: 'Gerenciar Produtos', desc: 'Adicionar e editar produtos', color: 'text-blue-600', bg: 'bg-blue-50' },
            { href: '/dashboard/orders',   icon: ShoppingBag, label: 'Ver Pedidos',      desc: 'Gerenciar pedidos da loja', color: 'text-purple-600', bg: 'bg-purple-50' },
            { href: '/dashboard/chat',     icon: MessageCircle, label: 'Chat com Clientes', desc: 'Responder mensagens',  color: 'text-orange-600', bg: 'bg-orange-50' },
          ].map((item) => (
            <Link key={item.href} href={item.href}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className={`w-10 h-10 ${item.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <item.icon className={`h-5 w-5 ${item.color}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{item.label}</p>
                    <p className="text-xs text-gray-500">{item.desc}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
