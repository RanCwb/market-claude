'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

const STATUS_MAP: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'warning' | 'success' }> = {
  PENDING: { label: 'Pendente', variant: 'warning' },
  CONFIRMED: { label: 'Confirmado', variant: 'default' },
  PROCESSING: { label: 'Processando', variant: 'default' },
  SHIPPED: { label: 'Enviado', variant: 'secondary' },
  DELIVERED: { label: 'Entregue', variant: 'success' },
  CANCELLED: { label: 'Cancelado', variant: 'destructive' },
};

export default function AdminOrdersPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', page, status],
    queryFn: () =>
      api.get('/admin/orders', { params: { page, status: status || undefined } }).then((r) => r.data),
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/orders/${id}/status`, { status }).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Status atualizado!');
    },
    onError: () => toast.error('Erro ao atualizar status'),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <h1 className="text-2xl font-bold text-gray-900">Gerenciar Pedidos</h1>
        <div className="flex gap-2 flex-wrap">
          {['', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((s) => (
            <button
              key={s}
              onClick={() => { setStatus(s); setPage(1); }}
              className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${status === s ? 'bg-primary-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}
            >
              {s ? STATUS_MAP[s]?.label ?? s : 'Todos'}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : (
        <div className="space-y-3">
          {data?.data?.map((order: any) => (
            <Card key={order.id}>
              <CardContent className="p-5 flex items-start justify-between flex-wrap gap-3">
                <div>
                  <p className="font-semibold text-gray-900">Pedido #{order.id.slice(-8).toUpperCase()}</p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {order.customer?.name} → {order.store?.name} · {formatDate(order.createdAt)}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {order.items?.length ?? 0} {(order.items?.length ?? 0) === 1 ? 'item' : 'itens'}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <Badge variant={STATUS_MAP[order.status]?.variant ?? 'default'}>
                    {STATUS_MAP[order.status]?.label ?? order.status}
                  </Badge>
                  <span className="font-bold text-gray-900">{formatCurrency(Number(order.total))}</span>
                  {order.status === 'PENDING' && (
                    <Button size="sm" variant="destructive" onClick={() => updateStatus({ id: order.id, status: 'CANCELLED' })}>
                      Cancelar
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {!data?.data?.length && (
            <div className="text-center py-12 text-gray-400">Nenhum pedido encontrado</div>
          )}
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            Anterior
          </Button>
          <span className="text-sm text-gray-600">Página {page} de {data.totalPages}</span>
          <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page === data.totalPages}>
            Próxima
          </Button>
        </div>
      )}
    </div>
  );
}
