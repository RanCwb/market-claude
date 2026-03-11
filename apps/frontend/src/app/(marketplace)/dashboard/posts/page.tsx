'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { formatDate, getImageUrl } from '@/lib/utils';
import toast from 'react-hot-toast';
import { PostFormModal } from '@/components/dashboard/PostFormModal';

export default function DashboardPostsPage() {
  const [page, setPage] = useState(1);
  const [modalPost, setModalPost] = useState<any | null | 'new'>(null);
  const queryClient = useQueryClient();

  const { data: store } = useQuery({
    queryKey: ['my-store'],
    queryFn: () => api.get('/stores/dashboard/my').then((r) => r.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['my-posts', store?.id, page],
    queryFn: () =>
      api.get('/posts', { params: { storeId: store?.id, page } }).then((r) => r.data),
    enabled: !!store?.id,
  });

  const { mutate: deletePost } = useMutation({
    mutationFn: (id: string) => api.delete(`/posts/${id}`).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-posts'] });
      toast.success('Post removido!');
    },
    onError: () => toast.error('Erro ao remover post'),
  });

  return (
    <>
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Meus Posts</h1>
          <Button size="sm" onClick={() => setModalPost('new')}>
            <Plus className="h-4 w-4 mr-2" /> Novo Post
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
        ) : (
          <div className="space-y-3">
            {data?.data?.map((post: any) => (
              <Card key={post.id}>
                <CardContent className="p-4 flex items-start gap-4">
                  {post.image ? (
                    <img
                      src={getImageUrl(post.image)}
                      alt={post.title}
                      className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center text-gray-300 text-2xl">
                      📝
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{post.title}</p>
                    <p className="text-sm text-gray-500 mt-0.5">{formatDate(post.createdAt)}</p>
                    {post.content && (
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">{post.content}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant={post.status === 'PUBLISHED' ? 'success' : 'outline'}>
                      {post.status === 'PUBLISHED' ? 'Publicado' : 'Rascunho'}
                    </Badge>
                    <Button size="sm" variant="outline" onClick={() => setModalPost(post)}>
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        if (confirm('Tem certeza que deseja remover este post?')) {
                          deletePost(post.id);
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {!data?.data?.length && (
              <div className="text-center py-12 text-gray-400">
                Você ainda não tem posts. Crie o primeiro!
              </div>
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

      {modalPost !== null && (
        <PostFormModal
          post={modalPost === 'new' ? undefined : modalPost}
          onClose={() => setModalPost(null)}
        />
      )}
    </>
  );
}
