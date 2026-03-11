'use client';

import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Star, ShoppingCart, MessageCircle, Store, ChevronLeft, ChevronRight } from 'lucide-react';
import { useProduct } from '@/hooks/useProducts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, getImageUrl, formatRelativeTime } from '@/lib/utils';
import { useAddToCart } from '@/hooks/useCart';
import { useAuthStore } from '@/store/auth.store';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          className="p-0.5"
        >
          <Star className={cn('h-7 w-7 transition-colors', (hovered || value) >= s ? 'fill-accent-500 text-accent-500' : 'text-gray-300')} />
        </button>
      ))}
    </div>
  );
}

export default function ProductPage() {
  const { storeSlug, productSlug } = useParams<{ storeSlug: string; productSlug: string }>();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviewPage, setReviewPage] = useState(1);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState('');

  const { data: product, isLoading } = useProduct(storeSlug, productSlug);
  const { mutate: addToCart, isPending: addingToCart } = useAddToCart();
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutate: startChat } = useMutation({
    mutationFn: (storeId: string) => api.post('/chat/conversations', { storeId }).then((r) => r.data),
    onSuccess: (conv) => router.push(`/chat/${conv.id}`),
  });

  const { data: reviewsData, isLoading: reviewsLoading } = useQuery({
    queryKey: ['product-reviews', product?.id, reviewPage],
    queryFn: () => api.get(`/reviews/product/${product!.id}`, { params: { page: reviewPage } }).then((r) => r.data),
    enabled: !!product?.id,
    staleTime: 2 * 60 * 1000,
  });

  const { mutate: submitReview, isPending: submitting } = useMutation({
    mutationFn: () => api.post(`/reviews/product/${product!.id}`, { rating: newRating, comment: newComment || undefined }).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-reviews', product?.id] });
      queryClient.invalidateQueries({ queryKey: ['product', storeSlug, productSlug] });
      toast.success('Avaliação enviada!');
      setNewRating(0);
      setNewComment('');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Erro ao enviar avaliação');
    },
  });

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRating === 0) { toast.error('Selecione uma nota'); return; }
    submitReview();
  };

  if (isLoading) {
    return (
      <div className="container-marketplace py-8">
        <div className="grid lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-12 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return <div className="container-marketplace py-16 text-center text-gray-500">Produto não encontrado</div>;

  const price = Number(product.price);
  const comparePrice = product.comparePrice ? Number(product.comparePrice) : null;
  const discount = comparePrice ? Math.round(((comparePrice - price) / comparePrice) * 100) : 0;

  const isCustomer = isAuthenticated && user?.role === 'CUSTOMER';
  const hasReviewed = reviewsData?.data?.some((r: any) => r.customer?.id === user?.id);

  return (
    <div className="container-marketplace py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-primary-600">Início</Link>
        {' / '}
        <Link href={`/marketplace?category=${product.category.slug}`} className="hover:text-primary-600">{product.category.name}</Link>
        {' / '}
        <span className="text-gray-900">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-12">
        {/* Images */}
        <div>
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 mb-4">
            <Image
              src={getImageUrl(product.images[selectedImage]?.url)}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            {discount > 0 && (
              <div className="absolute top-4 left-4">
                <Badge variant="destructive" className="text-sm font-bold px-3 py-1">-{discount}%</Badge>
              </div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {product.images.map((img: any, i: number) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImage(i)}
                  className={`relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-colors ${selectedImage === i ? 'border-primary-500' : 'border-transparent'}`}
                >
                  <Image src={getImageUrl(img.url)} alt="" fill sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {/* Store */}
          <Link href={`/store/${product.store.slug}`} className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 mb-3 group">
            <Store className="h-4 w-4" />
            <span className="group-hover:underline">{product.store.name}</span>
            {product.store.rating > 0 && (
              <span className="flex items-center gap-1 ml-1 text-xs text-accent-600">
                <Star className="h-3 w-3 fill-accent-500 text-accent-500" />
                {Number(product.store.rating).toFixed(1)}
              </span>
            )}
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 mb-3">{product.name}</h1>

          {/* Rating */}
          {product.totalReviews > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-5 w-5 ${i < Math.round(product.rating) ? 'fill-accent-500 text-accent-500' : 'text-gray-300'}`} />
                ))}
              </div>
              <span className="font-medium text-gray-700">{Number(product.rating).toFixed(1)}</span>
              <span className="text-gray-400">({product.totalReviews} avaliações)</span>
            </div>
          )}

          {/* Price */}
          <div className="mb-6">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-gray-900">{formatCurrency(price)}</span>
              {comparePrice && (
                <span className="text-xl text-gray-400 line-through">{formatCurrency(comparePrice)}</span>
              )}
            </div>
            {product.stock > 0 && product.stock <= 5 && (
              <p className="text-orange-500 text-sm mt-1">Restam apenas {product.stock} unidades!</p>
            )}
          </div>

          {/* Quantity + Add to cart */}
          {product.stock > 0 ? (
            <div className="flex gap-3 mb-6">
              <div className="flex items-center border border-gray-200 rounded-xl">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-3 hover:bg-gray-50 rounded-l-xl">-</button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} className="px-4 py-3 hover:bg-gray-50 rounded-r-xl">+</button>
              </div>
              <Button
                size="lg"
                className="flex-1"
                onClick={() => addToCart({ productId: product.id, quantity })}
                loading={addingToCart}
              >
                <ShoppingCart className="h-5 w-5 mr-2" /> Adicionar ao Carrinho
              </Button>
            </div>
          ) : (
            <div className="mb-6">
              <Button size="lg" disabled className="w-full">Produto indisponível</Button>
            </div>
          )}

          {/* Chat button */}
          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() => {
              if (!isAuthenticated) { router.push('/login'); return; }
              startChat(product.store.id);
            }}
          >
            <MessageCircle className="h-5 w-5 mr-2" /> Falar com a loja
          </Button>

          {/* Description */}
          {product.description && (
            <div className="mt-8 border-t pt-6">
              <h2 className="font-semibold text-gray-900 mb-3">Descrição</h2>
              <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">{product.description}</p>
            </div>
          )}
        </div>
      </div>

      {/* Reviews section */}
      <div className="mt-12 border-t pt-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            Avaliações
            {product.totalReviews > 0 && (
              <span className="ml-2 text-base font-normal text-gray-500">({product.totalReviews})</span>
            )}
          </h2>
          {product.totalReviews > 0 && (
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className={cn('h-4 w-4', s <= Math.round(product.rating) ? 'fill-accent-500 text-accent-500' : 'fill-gray-200 text-gray-200')} />
                ))}
              </div>
              <span className="font-semibold text-gray-700">{Number(product.rating).toFixed(1)}</span>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Review form */}
          <div className="lg:col-span-1">
            {isCustomer && !hasReviewed ? (
              <div className="bg-white rounded-xl border border-gray-100 p-5 sticky top-4">
                <h3 className="font-semibold text-gray-900 mb-4">Deixe sua avaliação</h3>
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Sua nota</label>
                    <StarPicker value={newRating} onChange={setNewRating} />
                    {newRating > 0 && (
                      <p className="text-xs text-gray-400 mt-1">
                        {['', 'Péssimo', 'Ruim', 'Regular', 'Bom', 'Excelente'][newRating]}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Comentário (opcional)</label>
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Conte sua experiência com este produto..."
                      rows={4}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={submitting || newRating === 0}>
                    {submitting ? 'Enviando...' : 'Enviar Avaliação'}
                  </Button>
                </form>
              </div>
            ) : isCustomer && hasReviewed ? (
              <div className="bg-green-50 rounded-xl border border-green-100 p-5 text-center">
                <Star className="h-8 w-8 fill-accent-400 text-accent-400 mx-auto mb-2" />
                <p className="font-medium text-gray-800 text-sm">Você já avaliou este produto</p>
                <p className="text-xs text-gray-500 mt-1">Obrigado pelo seu feedback!</p>
              </div>
            ) : !isAuthenticated ? (
              <div className="bg-gray-50 rounded-xl border border-gray-100 p-5 text-center">
                <p className="text-sm text-gray-600 mb-3">Faça login para avaliar este produto</p>
                <Button variant="outline" size="sm" onClick={() => router.push('/login')}>Entrar</Button>
              </div>
            ) : null}
          </div>

          {/* Reviews list */}
          <div className="lg:col-span-2">
            {reviewsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
              </div>
            ) : reviewsData?.data?.length > 0 ? (
              <>
                <div className="space-y-3">
                  {reviewsData.data.map((review: any) => (
                    <div key={review.id} className="bg-white rounded-xl border border-gray-100 p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-primary-700 font-semibold text-sm">{review.customer.name.charAt(0)}</span>
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 text-sm">{review.customer.name}</p>
                          <p className="text-xs text-gray-400">{formatRelativeTime(review.createdAt)}</p>
                        </div>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={cn('h-4 w-4', i < review.rating ? 'fill-accent-500 text-accent-500' : 'fill-gray-200 text-gray-200')} />
                          ))}
                        </div>
                      </div>
                      {review.comment && <p className="text-gray-600 text-sm leading-relaxed">{review.comment}</p>}
                    </div>
                  ))}
                </div>

                {reviewsData.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-4">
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
              <div className="text-center py-12 text-gray-400 bg-white rounded-xl border border-gray-100">
                <Star className="h-10 w-10 mx-auto mb-3 text-gray-200" />
                <p className="font-medium text-gray-500">Nenhuma avaliação ainda</p>
                <p className="text-sm mt-1">Seja o primeiro a avaliar este produto!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
