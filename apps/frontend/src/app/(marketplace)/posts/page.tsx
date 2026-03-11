'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';
import { formatRelativeTime, getImageUrl } from '@/lib/utils';

export default function PostsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [inputValue, setInputValue] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['posts', { search, page }],
    queryFn: () =>
      api.get('/posts', { params: { search: search || undefined, page, limit: 12 } }).then((r) => r.data),
    staleTime: 2 * 60 * 1000,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(inputValue);
    setPage(1);
  };

  return (
    <div className="container-marketplace py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Novidades das Lojas</h1>
        <p className="text-gray-500">Promoções, lançamentos e posts recentes</p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-8 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="search"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Buscar posts..."
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <Button type="submit" size="sm">Buscar</Button>
      </form>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.data?.map((post: any) => (
              <Link key={post.id} href={`/posts/${post.store.slug}/${post.slug}`}>
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow h-full">
                  {post.image ? (
                    <div className="relative h-48">
                      <Image src={getImageUrl(post.image)} alt={post.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                    </div>
                  ) : (
                    <div className="h-48 bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
                      <span className="text-4xl">📝</span>
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
                        {post.store.name}
                      </span>
                      <span className="text-xs text-gray-400">
                        {post.publishedAt ? formatRelativeTime(post.publishedAt) : formatRelativeTime(post.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 line-clamp-2">{post.title}</h3>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-3">{post.content}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {!data?.data?.length && (
            <div className="text-center py-16 text-gray-400">
              {search ? 'Nenhum post encontrado para esta busca.' : 'Nenhum post publicado ainda.'}
            </div>
          )}

          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                Anterior
              </Button>
              <span className="text-sm text-gray-600">Página {page} de {data.totalPages}</span>
              <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page === data.totalPages}>
                Próxima
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
