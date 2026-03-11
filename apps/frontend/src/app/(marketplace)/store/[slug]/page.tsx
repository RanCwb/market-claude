'use client';

import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Star, Package, MessageCircle, MapPin, FileText, Info, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { getImageUrl, formatDate, formatRelativeTime, cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import toast from 'react-hot-toast';

type Tab = 'products' | 'posts' | 'reviews' | 'about';

function StarRow({ count, total, stars, color }: { count: number; total: number; stars: number; color: string }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-4 text-gray-500 text-right">{stars}</span>
      <Star className="h-3.5 w-3.5 flex-shrink-0" style={{ fill: color, color }} />
      <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
        <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <span className="w-6 text-gray-400 text-xs">{count}</span>
    </div>
  );
}

export default function StorePage() {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('products');
  const [reviewPage, setReviewPage] = useState(1);

  const { data: store, isLoading } = useQuery({
    queryKey: ['store', slug],
    queryFn: () => api.get(`/stores/${slug}`).then((r) => r.data),
  });

  const { data: reviewsData, isLoading: reviewsLoading } = useQuery({
    queryKey: ['store-reviews', slug, reviewPage],
    queryFn: () => api.get(`/stores/${slug}/reviews`, { params: { page: reviewPage, limit: 10 } }).then((r) => r.data),
    enabled: tab === 'reviews',
    staleTime: 2 * 60 * 1000,
  });

  const { mutate: startChat, isPending: chatLoading } = useMutation({
    mutationFn: (storeId: string) => api.post('/chat/conversations', { storeId }).then((r) => r.data),
    onSuccess: (conv) => router.push(`/chat/${conv.id}`),
    onError: () => toast.error('Erro ao iniciar conversa'),
  });

  const handleChat = () => {
    if (!isAuthenticated) { router.push('/login'); return; }
    if (user?.role === 'CUSTOMER') startChat(store.id);
  };

  if (isLoading) {
    return (
      <div className="container-marketplace py-8">
        <Skeleton className="h-48 w-full rounded-2xl mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-square rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!store) {
    return <div className="container-marketplace py-16 text-center text-gray-500">Loja não encontrada</div>;
  }

  const tabs = [
    { id: 'products' as Tab, label: 'Produtos', icon: Package, count: store._count?.products },
    { id: 'posts' as Tab, label: 'Posts', icon: FileText, count: store._count?.posts },
    { id: 'reviews' as Tab, label: 'Avaliações', icon: Star, count: store.totalReviews || undefined },
    { id: 'about' as Tab, label: 'Sobre', icon: Info },
  ];

  // Compute star distribution from reviews data when available
  const starCounts = [5, 4, 3, 2, 1].map((s) => ({
    stars: s,
    count: reviewsData?.data?.filter((r: any) => r.rating === s).length ?? 0,
  }));

  const primary = store.primaryColor || '#2563EB';
  const accent = store.accentColor || '#7C3AED';

  return (
    <div className="bg-background">
      {/* Store header */}
      <div className="bg-white border-b border-gray-100">
        {/* Banner */}
        <div className="relative">
          {store.banner ? (
            <div className="h-44 w-full overflow-hidden">
              <Image src={getImageUrl(store.banner)} alt={`${store.name} banner`} fill sizes="100vw" className="object-cover" />
              <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.25))` }} />
            </div>
          ) : (
            <div className="h-28 w-full" style={{ background: `linear-gradient(135deg, ${primary}33, ${accent}22)` }} />
          )}
          {/* Logo — overlaps bottom of banner */}
          <div className="absolute bottom-0 translate-y-1/2 left-6 md:left-8 z-10">
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-white border-4 border-white shadow-lg">
              {store.logo ? (
                <Image src={getImageUrl(store.logo)} alt={store.name} width={96} height={96} className="object-cover w-full h-full" />
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${primary}22` }}>
                  <span className="font-bold text-3xl" style={{ color: primary }}>{store.name.charAt(0)}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="container-marketplace pt-16 pb-6">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {/* Info */}
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{store.name}</h1>
              {store.description && (
                <p className="text-gray-600 mt-2 max-w-2xl">{store.description}</p>
              )}

              <div className="flex flex-wrap items-center gap-4 mt-4">
                {store.totalReviews > 0 && (
                  <button
                    onClick={() => setTab('reviews')}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full hover:opacity-80 transition-opacity cursor-pointer"
                    style={{ backgroundColor: `${accent}18` }}
                  >
                    <Star className="h-4 w-4" style={{ fill: accent, color: accent }} />
                    <span className="font-semibold" style={{ color: accent }}>{store.rating.toFixed(1)}</span>
                    <span className="text-gray-500 text-sm">({store.totalReviews} avaliações)</span>
                  </button>
                )}
                {store._count && (
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <Package className="h-4 w-4" />
                    <span className="text-sm">{store._count.products} produtos</span>
                  </div>
                )}
                {store.city && (
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <MapPin className="h-4 w-4" />
                    <span className="text-sm">{store.city}, {store.state}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            {user?.role === 'CUSTOMER' && (
              <button
                onClick={handleChat}
                disabled={chatLoading}
                className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: primary }}
              >
                <MessageCircle className="h-4 w-4" /> Falar com a loja
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="container-marketplace">
          <div className="flex gap-1 border-b border-gray-100 overflow-x-auto">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  'flex items-center gap-2 px-5 py-3.5 text-sm font-medium border-b-2 transition-colors -mb-px whitespace-nowrap',
                  tab === t.id ? 'border-current' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                )}
                style={tab === t.id ? { color: primary } : undefined}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
                {t.count !== undefined && t.count > 0 && (
                  <span
                    className="text-xs px-1.5 py-0.5 rounded-full"
                    style={tab === t.id
                      ? { backgroundColor: `${primary}22`, color: primary }
                      : { backgroundColor: '#f3f4f6', color: '#6b7280' }
                    }
                  >
                    {t.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab content */}
      <div className="container-marketplace py-8">

        {/* Products tab */}
        {tab === 'products' && (
          store.products?.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {store.products.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-400">
              <Package className="h-10 w-10 mx-auto mb-3 text-gray-300" />
              <p className="font-medium">Nenhum produto disponível ainda</p>
            </div>
          )
        )}

        {/* Posts tab */}
        {tab === 'posts' && (
          store.posts?.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {store.posts.map((post: any) => (
                <Link key={post.id} href={`/posts/${store.slug}/${post.slug}`}>
                  <div className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                    {post.image ? (
                      <div className="relative h-44">
                        <Image src={getImageUrl(post.image)} alt={post.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                      </div>
                    ) : (
                      <div className="h-20 bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
                        <FileText className="h-8 w-8 text-primary-200" />
                      </div>
                    )}
                    <div className="p-5">
                      <h3 className="font-semibold text-gray-900 line-clamp-2">{post.title}</h3>
                      <p className="text-sm text-gray-500 mt-1 line-clamp-3">{post.content}</p>
                      {post.publishedAt && (
                        <div className="flex items-center gap-1.5 mt-3 text-xs text-gray-400">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(post.publishedAt)}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-400">
              <FileText className="h-10 w-10 mx-auto mb-3 text-gray-300" />
              <p className="font-medium">Nenhum post publicado ainda</p>
            </div>
          )
        )}

        {/* Reviews tab */}
        {tab === 'reviews' && (
          <div className="max-w-3xl space-y-6">
            {/* Summary card */}
            {store.totalReviews > 0 && (
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <div className="flex gap-8 items-start">
                  <div className="text-center flex-shrink-0">
                    <div className="text-5xl font-bold text-gray-900">{store.rating.toFixed(1)}</div>
                    <div className="flex gap-0.5 justify-center my-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-4 w-4" style={s <= Math.round(store.rating) ? { fill: accent, color: accent } : { fill: '#e5e7eb', color: '#e5e7eb' }} />
                      ))}
                    </div>
                    <p className="text-sm text-gray-500">{store.totalReviews} avaliações</p>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {[5, 4, 3, 2, 1].map((s) => (
                      <StarRow
                        key={s}
                        stars={s}
                        count={reviewsData?.data?.filter((r: any) => r.rating === s).length ?? 0}
                        total={reviewsData?.data?.length ?? 1}
                        color={accent}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Reviews list */}
            {reviewsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
              </div>
            ) : reviewsData?.data?.length > 0 ? (
              <>
                <div className="space-y-3">
                  {reviewsData.data.map((review: any) => (
                    <div key={review.id} className="bg-white rounded-xl border border-gray-100 p-5">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${primary}22` }}>
                          <span className="font-semibold text-sm" style={{ color: primary }}>{review.customer.name.charAt(0)}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div>
                              <span className="font-medium text-gray-900 text-sm">{review.customer.name}</span>
                              <span className="text-gray-400 text-xs ml-2">{formatRelativeTime(review.createdAt)}</span>
                            </div>
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} className="h-3.5 w-3.5" style={s <= review.rating ? { fill: accent, color: accent } : { fill: '#e5e7eb', color: '#e5e7eb' }} />
                              ))}
                            </div>
                          </div>
                          {review.product && (
                            <Link href={`/product/${store.slug}/${review.product.slug}`} className="text-xs hover:underline mt-0.5 block" style={{ color: primary }}>
                              {review.product.name}
                            </Link>
                          )}
                          {review.comment && <p className="text-gray-600 text-sm mt-2">{review.comment}</p>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {reviewsData.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <Button variant="outline" size="sm" onClick={() => setReviewPage((p) => Math.max(1, p - 1))} disabled={reviewPage === 1}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm text-gray-600">Página {reviewPage} de {reviewsData.totalPages}</span>
                    <Button variant="outline" size="sm" onClick={() => setReviewPage((p) => p + 1)} disabled={reviewPage === reviewsData.totalPages}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16 text-gray-400">
                <Star className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                <p className="font-medium">Nenhuma avaliação ainda</p>
                <p className="text-sm mt-1">Compre um produto desta loja para avaliar</p>
              </div>
            )}
          </div>
        )}

        {/* About tab */}
        {tab === 'about' && (
          <div className="max-w-2xl space-y-6">
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Sobre a loja</h2>
              <div className="space-y-3 text-sm text-gray-600">
                {store.description && (
                  <p className="leading-relaxed">{store.description}</p>
                )}
                {store.city && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <span>{store.city}, {store.state}</span>
                  </div>
                )}
                {store.phone && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">📞</span>
                    <span>{store.phone}</span>
                  </div>
                )}
                {store.email && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">✉️</span>
                    <span>{store.email}</span>
                  </div>
                )}
                {!store.description && !store.city && !store.phone && !store.email && (
                  <p className="text-gray-400 italic">Esta loja ainda não preencheu suas informações.</p>
                )}
              </div>
            </div>

            {store.totalReviews > 0 && (
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-gray-900">Avaliação geral</h2>
                  <button onClick={() => setTab('reviews')} className="text-sm hover:underline" style={{ color: primary }}>
                    Ver todas →
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-5xl font-bold text-gray-900">{store.rating.toFixed(1)}</div>
                  <div>
                    <div className="flex gap-0.5 mb-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-5 w-5" style={s <= Math.round(store.rating) ? { fill: accent, color: accent } : { fill: '#e5e7eb', color: '#e5e7eb' }} />
                      ))}
                    </div>
                    <p className="text-sm text-gray-500">{store.totalReviews} avaliações</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
