'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Star, Trash2, Search, Package } from 'lucide-react';
import { formatRelativeTime, cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function AdminReviewsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reviews', page, search],
    queryFn: () =>
      api.get('/admin/reviews', { params: { page, search: search || undefined } }).then((r) => r.data),
  });

  const { mutate: deleteReview } = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/reviews/${id}`).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
      toast.success('Avaliação removida!');
    },
    onError: () => toast.error('Erro ao remover avaliação'),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  // Group reviews by product
  const grouped = data?.data?.reduce((acc: Record<string, any>, review: any) => {
    const key = review.product.id;
    if (!acc[key]) acc[key] = { product: review.product, reviews: [] };
    acc[key].reviews.push(review);
    return acc;
  }, {});

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gerenciar Avaliações</h1>
          {data && <p className="text-sm text-gray-500 mt-1">{data.total} avaliações encontradas</p>}
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar produto ou cliente..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-sm w-72 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <Button type="submit" size="sm">Buscar</Button>
        </form>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : grouped && Object.keys(grouped).length > 0 ? (
        <div className="space-y-3">
          {Object.values(grouped as Record<string, any>).map(({ product, reviews }) => (
            <Card key={product.id}>
              <CardContent className="p-0">
                {/* Product header */}
                <button
                  className="w-full p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors rounded-t-xl text-left"
                  onClick={() => setExpandedProduct(expandedProduct === product.id ? null : product.id)}
                >
                  <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Package className="h-5 w-5 text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{product.name}</p>
                    <p className="text-sm text-gray-500">
                      <Link href={`/store/${product.store.slug}`} className="hover:text-primary-600" onClick={(e) => e.stopPropagation()}>
                        {product.store.name}
                      </Link>
                      <span className="mx-1.5">·</span>
                      <span>{reviews.length} avaliação{reviews.length !== 1 ? 'ões' : ''}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-500 flex-shrink-0">
                    <Star className="h-4 w-4 fill-accent-400 text-accent-400" />
                    <span>{(reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length).toFixed(1)}</span>
                  </div>
                  <span className={cn('text-xs text-gray-400 transition-transform flex-shrink-0', expandedProduct === product.id ? 'rotate-180' : '')}>
                    ▼
                  </span>
                </button>

                {/* Reviews list */}
                {expandedProduct === product.id && (
                  <div className="border-t border-gray-100 divide-y divide-gray-50">
                    {reviews.map((review: any) => (
                      <div key={review.id} className="px-4 py-3 flex items-start gap-3 hover:bg-gray-50">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-gray-600 font-semibold text-xs">{review.customer.name.charAt(0)}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-gray-900 text-sm">{review.customer.name}</span>
                            <span className="text-gray-400 text-xs">{review.customer.email}</span>
                            <span className="text-gray-300 text-xs">·</span>
                            <span className="text-gray-400 text-xs">{formatRelativeTime(review.createdAt)}</span>
                          </div>
                          <div className="flex gap-0.5 my-1">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star key={s} className={cn('h-3.5 w-3.5', s <= review.rating ? 'fill-accent-400 text-accent-400' : 'fill-gray-200 text-gray-200')} />
                            ))}
                          </div>
                          {review.comment && (
                            <p className="text-gray-600 text-sm">{review.comment}</p>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="flex-shrink-0"
                          onClick={() => {
                            if (confirm(`Remover avaliação de ${review.customer.name}?`)) {
                              deleteReview(review.id);
                            }
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-gray-400">
          <Star className="h-10 w-10 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">Nenhuma avaliação encontrada</p>
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Anterior</Button>
          <span className="text-sm text-gray-600">Página {page} de {data.totalPages}</span>
          <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page === data.totalPages}>Próxima</Button>
        </div>
      )}
    </div>
  );
}
