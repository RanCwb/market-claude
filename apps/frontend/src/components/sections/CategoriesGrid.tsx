'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

export function CategoriesGrid() {
  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then((r) => r.data),
    staleTime: 10 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-9 gap-4">
        {Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-9 gap-3">
      {categories?.slice(0, 18).map((cat: any) => (
        <Link
          key={cat.id}
          href={`/marketplace?category=${cat.id}`}
          className="flex flex-col items-center gap-2 p-3 bg-white rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50 transition-all group"
        >
          <span className="text-2xl">{cat.icon}</span>
          <span className="text-xs font-medium text-gray-700 text-center group-hover:text-primary-700 leading-tight">
            {cat.name}
          </span>
        </Link>
      ))}
    </div>
  );
}
