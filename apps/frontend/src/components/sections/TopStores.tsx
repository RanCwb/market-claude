'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { StoreCard } from '@/components/marketplace/StoreCard';
import { Skeleton } from '@/components/ui/skeleton';

export function TopStores() {
  const { data, isLoading } = useQuery({
    queryKey: ['stores', { limit: 6 }],
    queryFn: () => api.get('/stores', { params: { limit: 6 } }).then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {data?.data?.map((store: any) => <StoreCard key={store.id} store={store} />)}
    </div>
  );
}
