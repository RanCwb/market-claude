'use client';

import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Store, Calendar } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';
import { getImageUrl, formatDate } from '@/lib/utils';

export default function PostDetailPage() {
  const { storeSlug, postSlug } = useParams<{ storeSlug: string; postSlug: string }>();

  const { data: post, isLoading } = useQuery({
    queryKey: ['post', storeSlug, postSlug],
    queryFn: () => api.get(`/posts/${storeSlug}/${postSlug}`).then((r) => r.data),
  });

  if (isLoading) {
    return (
      <div className="container-marketplace py-10 max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container-marketplace py-20 text-center text-gray-500">
        Post não encontrado
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <div className="container-marketplace py-8 max-w-3xl mx-auto">
        {/* Back */}
        <Link
          href={`/store/${post.store.slug}`}
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para a loja
        </Link>

        {/* Cover image */}
        {post.image && (
          <div className="relative w-full h-64 md:h-80 rounded-2xl overflow-hidden mb-8 bg-gray-100">
            <Image src={getImageUrl(post.image)} alt={post.title} fill sizes="(max-width: 768px) 100vw, 896px" className="object-cover" />
          </div>
        )}

        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{post.title}</h1>

        {/* Meta */}
        <div className="flex items-center gap-4 mb-8 pb-8 border-b border-gray-100">
          <Link
            href={`/store/${post.store.slug}`}
            className="flex items-center gap-2 text-sm font-medium text-primary-600 hover:text-primary-700 bg-primary-50 px-3 py-1.5 rounded-full transition-colors"
          >
            <Store className="h-3.5 w-3.5" />
            {post.store.name}
          </Link>
          {post.publishedAt && (
            <div className="flex items-center gap-1.5 text-sm text-gray-500">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(post.publishedAt)}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="prose prose-gray max-w-none">
          {post.content.split('\n').map((paragraph: string, i: number) =>
            paragraph.trim() ? (
              <p key={i} className="text-gray-700 leading-relaxed mb-4">
                {paragraph}
              </p>
            ) : (
              <br key={i} />
            )
          )}
        </div>

        {/* Store CTA */}
        <div className="mt-12 p-6 bg-primary-50 rounded-2xl flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-gray-900">Post de {post.store.name}</p>
            <p className="text-sm text-gray-500 mt-0.5">Veja todos os produtos e posts desta loja</p>
          </div>
          <Link
            href={`/store/${post.store.slug}`}
            className="flex-shrink-0 bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            Ver loja
          </Link>
        </div>
      </div>
    </div>
  );
}
