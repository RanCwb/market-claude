'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';
import { formatRelativeTime, getImageUrl } from '@/lib/utils';

export function LatestPosts() {
  const { data, isLoading } = useQuery({
    queryKey: ['posts', { limit: 6 }],
    queryFn: () => api.get('/posts', { params: { limit: 6 } }).then((r) => r.data),
    staleTime: 3 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {data?.data?.map((post: any) => (
        <Link key={post.id} href={`/posts/${post.store.slug}/${post.slug}`}>
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            {post.image && (
              <div className="relative h-40">
                <Image src={getImageUrl(post.image)} alt={post.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
              </div>
            )}
            <div className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
                  {post.store.name}
                </span>
                <span className="text-xs text-gray-400">
                  {formatRelativeTime(post.publishedAt ?? post.createdAt)}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 line-clamp-2">{post.title}</h3>
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">{post.content}</p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
