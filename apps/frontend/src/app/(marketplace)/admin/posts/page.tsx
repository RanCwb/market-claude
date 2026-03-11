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

export default function AdminPostsPage() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-posts', page],
    queryFn: () =>
      api.get('/admin/posts', { params: { page } }).then((r) => r.data),
  });

  const { mutate: deletePost } = useMutation({
    mutationFn: (id: string) => api.delete(`/posts/${id}`).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-posts'] });
      toast.success('Post removido!');
    },
    onError: () => toast.error('Erro ao remover post'),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gerenciar Posts</h1>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : (
        <div className="space-y-3">
          {data?.data?.map((post: any) => (
            <Card key={post.id}>
              <CardContent className="p-4 flex items-start gap-4">
                {post.images?.[0] ? (
                  <img src={post.images[0]} alt={post.title} className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                ) : (
                  <div className="w-14 h-14 bg-gray-100 rounded-lg flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{post.title}</p>
                  <p className="text-sm text-gray-500">
                    {post.store?.name} · {formatDate(post.createdAt)}
                  </p>
                  {post.content && (
                    <p className="text-sm text-gray-600 mt-1 truncate">{post.content}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant={post.isActive ? 'success' : 'outline'}>
                    {post.isActive ? 'Publicado' : 'Rascunho'}
                  </Badge>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      if (confirm('Tem certeza que deseja remover este post?')) {
                        deletePost(post.id);
                      }
                    }}
                  >
                    Remover
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {!data?.data?.length && (
            <div className="text-center py-12 text-gray-400">Nenhum post encontrado</div>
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
