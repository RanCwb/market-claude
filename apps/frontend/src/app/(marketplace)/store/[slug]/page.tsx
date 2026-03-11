'use client';

import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Star, Package, MessageCircle, MapPin } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { getImageUrl, formatDate } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function StorePage() {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  const { data: store, isLoading } = useQuery({
    queryKey: ['store', slug],
    queryFn: () => api.get(`/stores/${slug}`).then((r) => r.data),
  });

  const { mutate: startChat } = useMutation({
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

  if (!store) return <div className="container-marketplace py-16 text-center text-gray-500">Loja não encontrada</div>;

  return (
    <div className="bg-background">
      {/* Store header */}
      <div className="bg-white border-b border-gray-100">
        <div className="container-marketplace py-8">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {/* Logo */}
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0 border-4 border-white shadow">
              {store.logo ? (
                <Image src={getImageUrl(store.logo)} alt={store.name} width={96} height={96} className="object-cover w-full h-full" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-primary-100">
                  <span className="text-primary-700 font-bold text-3xl">{store.name.charAt(0)}</span>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{store.name}</h1>
              {store.description && <p className="text-gray-600 mt-2 max-w-2xl">{store.description}</p>}

              <div className="flex flex-wrap items-center gap-4 mt-4">
                {store.totalReviews > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="h-5 w-5 fill-accent-500 text-accent-500" />
                    <span className="font-semibold">{store.rating.toFixed(1)}</span>
                    <span className="text-gray-500 text-sm">({store.totalReviews} avaliações)</span>
                  </div>
                )}
                {store._count && (
                  <div className="flex items-center gap-1 text-gray-600">
                    <Package className="h-4 w-4" />
                    <span className="text-sm">{store._count.products} produtos</span>
                  </div>
                )}
                {store.city && (
                  <div className="flex items-center gap-1 text-gray-600">
                    <MapPin className="h-4 w-4" />
                    <span className="text-sm">{store.city}, {store.state}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button onClick={handleChat} variant="outline">
                <MessageCircle className="h-4 w-4 mr-2" /> Chat
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="container-marketplace py-10">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Produtos da Loja</h2>
        {store.products?.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {store.products.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400">Nenhum produto disponível</div>
        )}
      </div>

      {/* Posts */}
      {store.posts?.length > 0 && (
        <div className="bg-gray-50 py-10">
          <div className="container-marketplace">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Posts da Loja</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {store.posts.map((post: any) => (
                <Link key={post.id} href={`/posts/${store.slug}/${post.slug}`}>
                  <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
                    <h3 className="font-semibold text-gray-900 line-clamp-2">{post.title}</h3>
                    <p className="text-sm text-gray-500 mt-2 line-clamp-3">{post.content}</p>
                    <p className="text-xs text-gray-400 mt-4">{formatDate(post.publishedAt)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
