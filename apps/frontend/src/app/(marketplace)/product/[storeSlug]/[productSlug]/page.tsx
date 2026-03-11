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
import { formatCurrency, getImageUrl, formatDate } from '@/lib/utils';
import { useAddToCart } from '@/hooks/useCart';
import { useAuthStore } from '@/store/auth.store';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function ProductPage() {
  const { storeSlug, productSlug } = useParams<{ storeSlug: string; productSlug: string }>();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading } = useProduct(storeSlug, productSlug);
  const { mutate: addToCart, isPending: addingToCart } = useAddToCart();
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  const { mutate: startChat } = useMutation({
    mutationFn: (storeId: string) => api.post('/chat/conversations', { storeId }).then((r) => r.data),
    onSuccess: (conv) => router.push(`/chat/${conv.id}`),
  });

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

  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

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
                  <Image src={getImageUrl(img.url)} alt="" fill className="object-cover" />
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
              <span className="font-medium text-gray-700">{product.rating.toFixed(1)}</span>
              <span className="text-gray-400">({product.totalReviews} avaliações)</span>
            </div>
          )}

          {/* Price */}
          <div className="mb-6">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-gray-900">{formatCurrency(Number(product.price))}</span>
              {product.comparePrice && (
                <span className="text-xl text-gray-400 line-through">{formatCurrency(Number(product.comparePrice))}</span>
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

      {/* Reviews */}
      {product.reviews?.length > 0 && (
        <div className="mt-12 border-t pt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Avaliações dos Clientes</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {product.reviews.map((review: any) => (
              <div key={review.id} className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-700 font-semibold text-sm">{review.customer.name.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{review.customer.name}</p>
                    <p className="text-xs text-gray-400">{formatDate(review.createdAt)}</p>
                  </div>
                  <div className="flex ml-auto">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'fill-accent-500 text-accent-500' : 'text-gray-200'}`} />
                    ))}
                  </div>
                </div>
                {review.comment && <p className="text-gray-600 text-sm">{review.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
