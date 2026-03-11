'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

const STATUS_MAP: Record<string, { label: string; variant: any }> = {
  PENDING: { label: 'Pendente', variant: 'warning' },
  CONFIRMED: { label: 'Confirmado', variant: 'default' },
  PROCESSING: { label: 'Processando', variant: 'default' },
  SHIPPED: { label: 'Enviado', variant: 'secondary' },
  DELIVERED: { label: 'Entregue', variant: 'success' },
  CANCELLED: { label: 'Cancelado', variant: 'destructive' },
};

const NEXT_STATUS: Record<string, string> = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'PROCESSING',
  PROCESSING: 'SHIPPED',
  SHIPPED: 'DELIVERED',
};

export default function OrdersPage() {
  const { user } = useAuthStore();
  const isStore = user?.role === 'STORE_OWNER' || user?.role === 'STORE_STAFF';
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['orders', isStore ? 'store' : 'my', page],
    queryFn: () =>
      api.get(isStore ? '/orders/store' : '/orders/my', { params: { page } }).then((r) => r.data),
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/orders/${id}/status`, { status }).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Status atualizado!');
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isStore ? 'Pedidos da Loja' : 'Meus Pedidos'}
      </h1>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : (
        <div className="space-y-3">
          {data?.data?.map((order: any) => (
            <Card key={order.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">
                      Pedido #{order.id.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {isStore ? order.customer?.name : order.store?.name} · {formatDate(order.createdAt)}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {order.items?.length} {order.items?.length === 1 ? 'item' : 'itens'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <Badge variant={STATUS_MAP[order.status]?.variant}>
                      {STATUS_MAP[order.status]?.label}
                    </Badge>
                    <span className="font-bold text-gray-900">{formatCurrency(Number(order.total))}</span>
                    {isStore && NEXT_STATUS[order.status] && (
                      <Button
                        size="sm"
                        onClick={() => updateStatus({ id: order.id, status: NEXT_STATUS[order.status] })}
                      >
                        Avançar para {STATUS_MAP[NEXT_STATUS[order.status]]?.label}
                      </Button>
                    )}
                  </div>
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
          <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Anterior</Button>
          <span className="text-sm text-gray-600">Página {page} de {data.totalPages}</span>
          <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page === data.totalPages}>Próxima</Button>
        </div>
      )}
    </div>
  );
}
