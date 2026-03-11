'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

const STATUS_VARIANTS: Record<string, any> = {
  ACTIVE: 'success',
  PENDING: 'warning',
  SUSPENDED: 'destructive',
  INACTIVE: 'outline',
};

export default function AdminStoresPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-stores', page, status],
    queryFn: () => api.get('/admin/stores', { params: { page, status: status || undefined } }).then((r) => r.data),
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/admin/stores/${id}/status`, { status }).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-stores'] });
      toast.success('Status da loja atualizado');
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gerenciar Lojas</h1>
        <div className="flex gap-2">
          {['', 'PENDING', 'ACTIVE', 'SUSPENDED'].map((s) => (
            <button
              key={s}
              onClick={() => { setStatus(s); setPage(1); }}
              className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${status === s ? 'bg-primary-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}
            >
              {s || 'Todas'}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : (
        <div className="space-y-3">
          {data?.data?.map((store: any) => (
            <Card key={store.id}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-700 font-semibold">{store.name.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{store.name}</p>
                  <p className="text-sm text-gray-500">{store.owner.email} · {formatDate(store.createdAt)}</p>
                  <p className="text-xs text-gray-400">{store._count.products} produtos · {store._count.orders} pedidos</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={STATUS_VARIANTS[store.status]}>{store.status}</Badge>
                  {store.status === 'PENDING' && (
                    <Button size="sm" onClick={() => updateStatus({ id: store.id, status: 'ACTIVE' })}>
                      Aprovar
                    </Button>
                  )}
                  {store.status === 'ACTIVE' && (
                    <Button size="sm" variant="destructive" onClick={() => updateStatus({ id: store.id, status: 'SUSPENDED' })}>
                      Suspender
                    </Button>
                  )}
                  {store.status === 'SUSPENDED' && (
                    <Button size="sm" variant="outline" onClick={() => updateStatus({ id: store.id, status: 'ACTIVE' })}>
                      Reativar
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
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
