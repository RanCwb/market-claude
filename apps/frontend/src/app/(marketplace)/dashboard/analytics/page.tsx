'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, ShoppingBag, Package, Star, TrendingUp, Users, Activity } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import {
  AreaChart, Area, BarChart, Bar, RadialBarChart, RadialBar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
} from 'recharts';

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

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function AnalyticsPage() {
  const { data: dashData, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.get('/stores/dashboard/stats').then((r) => r.data),
  });

  const stats = dashData?.stats;
  const charts = dashData?.charts;
  const tickFormatter = (val: string, idx: number) => idx % 4 === 0 ? val : '';

  const kpis = [
    { icon: DollarSign,  label: 'Receita Total',    value: formatCurrency(Number(stats?.totalRevenue ?? 0)), color: 'text-green-600',  bg: 'bg-green-50' },
    { icon: ShoppingBag, label: 'Total de Pedidos',  value: stats?.totalOrders ?? 0,                         color: 'text-blue-600',   bg: 'bg-blue-50' },
    { icon: Package,     label: 'Produtos Ativos',   value: stats?.totalProducts ?? 0,                       color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { icon: Star,        label: 'Msgs não lidas',    value: stats?.unreadMessages ?? 0,                      color: 'text-yellow-600', bg: 'bg-yellow-50' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>

      {/* KPI cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi) => (
            <Card key={kpi.label}>
              <CardContent className="p-5">
                <div className={`w-10 h-10 ${kpi.bg} rounded-xl flex items-center justify-center mb-3`}>
                  <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
                </div>
                <p className="text-2xl font-bold text-gray-900">{kpi.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{kpi.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Revenue area chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="h-4 w-4 text-indigo-600" /> Receita & Pedidos — últimos 30 dias
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? <Skeleton className="h-56" /> : (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={charts?.ordersByDay ?? []} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="aGradPedidos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="aGradReceita" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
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
                  stroke="#6366f1" strokeWidth={2} fill="url(#aGradPedidos)" dot={false} />
                <Area yAxisId="right" type="monotone" dataKey="receita" name="receita"
                  stroke="#10b981" strokeWidth={2} fill="url(#aGradReceita)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Top products */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-purple-600" /> Top 5 Produtos por Vendas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-48" /> : charts?.topProducts?.length > 0 ? (
              <ResponsiveContainer width="100%" height={210}>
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
                  <Bar dataKey="vendas" name="vendas" radius={[0, 4, 4, 0]}>
                    {charts.topProducts.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-48 text-sm text-gray-400">
                Sem vendas registradas ainda
              </div>
            )}
          </CardContent>
        </Card>

        {/* Product revenue ranking */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-600" /> Receita por Produto
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-48" /> : charts?.topProducts?.length > 0 ? (
              <div className="space-y-3 pt-1">
                {charts.topProducts.map((p: any, i: number) => {
                  const max = charts.topProducts[0]?.vendas || 1;
                  const pct = Math.round((p.vendas / max) * 100);
                  return (
                    <div key={i}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-gray-800 truncate max-w-[60%]">{p.name}</span>
                        <span className="text-gray-500 text-xs">{p.vendas} vendas · {formatCurrency(p.preco * p.vendas)}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: COLORS[i % COLORS.length] }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 text-sm text-gray-400">
                Sem vendas registradas ainda
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
