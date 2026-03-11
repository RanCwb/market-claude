'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Users, Store, Package, ShoppingBag, DollarSign, TrendingUp, Activity } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

const STATUS_MAP: Record<string, { label: string; variant: any }> = {
  PENDING: { label: 'Pendente', variant: 'warning' },
  CONFIRMED: { label: 'Confirmado', variant: 'default' },
  DELIVERED: { label: 'Entregue', variant: 'success' },
  CANCELLED: { label: 'Cancelado', variant: 'destructive' },
};

function StatCard({ icon: Icon, label, value, color, bg, sub }: {
  icon: any; label: string; value: any; color: string; bg: string; sub?: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
          <Icon className={`h-5 w-5 ${color}`} />
        </div>
        <p className="text-2xl font-bold text-gray-900">{value ?? 0}</p>
        <p className="text-xs text-gray-500 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </CardContent>
    </Card>
  );
}

const CustomTooltip = ({ active, payload, label, currency }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg p-3 text-xs">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {currency && p.name === 'receita' ? formatCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.get('/admin/stats').then((r) => r.data),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    );
  }

  const stats = data?.stats;
  const charts = data?.charts;

  // Reduce to show every 3rd label on the x axis to avoid crowding
  const tickFormatter = (val: string, idx: number) => idx % 4 === 0 ? val : '';

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Platform Overview</h1>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Users}     label="Usuários"      value={stats?.totalUsers}    color="text-blue-600"   bg="bg-blue-50" />
        <StatCard icon={Store}     label="Lojas"         value={stats?.totalStores}   color="text-purple-600" bg="bg-purple-50" />
        <StatCard icon={Store}     label="Lojas Ativas"  value={stats?.activeStores}  color="text-green-600"  bg="bg-green-50" />
        <StatCard icon={Store}     label="Pendentes"     value={stats?.pendingStores} color="text-orange-600" bg="bg-orange-50" />
        <StatCard icon={Package}   label="Produtos"      value={stats?.totalProducts} color="text-indigo-600" bg="bg-indigo-50" />
        <StatCard icon={ShoppingBag} label="Pedidos"     value={stats?.totalOrders}   color="text-pink-600"   bg="bg-pink-50" />
      </div>

      {/* Revenue hero */}
      <Card className="border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #1d4ed8 0%, #7c3aed 100%)' }}>
        <CardContent className="p-6 flex items-center gap-6">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
            <DollarSign className="h-7 w-7 text-white" />
          </div>
          <div>
            <p className="text-sm text-white/70">Receita Total da Plataforma</p>
            <p className="text-4xl font-bold text-white">{formatCurrency(Number(stats?.totalRevenue || 0))}</p>
          </div>
          <TrendingUp className="h-16 w-16 text-white/10 ml-auto" />
        </CardContent>
      </Card>

      {/* Charts row 1 */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* Orders + Revenue trend */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-600" /> Pedidos & Receita — últimos 30 dias
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={charts?.ordersByDay ?? []} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPedidos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorReceita" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9ca3af' }} tickFormatter={tickFormatter} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#9ca3af' }} width={30} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#9ca3af' }} width={60}
                  tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip currency />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Area yAxisId="left" type="monotone" dataKey="pedidos" name="pedidos"
                  stroke="#3b82f6" strokeWidth={2} fill="url(#colorPedidos)" dot={false} />
                <Area yAxisId="right" type="monotone" dataKey="receita" name="receita"
                  stroke="#7c3aed" strokeWidth={2} fill="url(#colorReceita)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Store status donut */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Store className="h-4 w-4 text-purple-600" /> Status das Lojas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={charts?.storesByStatus ?? []}
                  cx="50%" cy="50%"
                  innerRadius={55} outerRadius={80}
                  dataKey="value" nameKey="name"
                  paddingAngle={3}
                >
                  {(charts?.storesByStatus ?? []).map((entry: any) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-1">
              {(charts?.storesByStatus ?? []).map((s: any) => (
                <div key={s.name} className="flex items-center gap-1.5 text-xs text-gray-600">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.name} <span className="font-semibold">{s.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User growth chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-4 w-4 text-green-600" /> Novos Usuários — últimos 30 dias
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={charts?.usersByDay ?? []} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9ca3af' }} tickFormatter={tickFormatter} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} width={28} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="usuarios" name="usuários" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent orders + users */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pedidos Recentes</CardTitle>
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
              {!data?.recentOrders?.length && (
                <p className="text-sm text-gray-400 text-center py-4">Nenhum pedido ainda</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Usuários Recentes</CardTitle>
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
