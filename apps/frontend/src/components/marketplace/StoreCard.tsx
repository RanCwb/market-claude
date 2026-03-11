import Link from 'next/link';
import Image from 'next/image';
import { Star, Package } from 'lucide-react';
import { getImageUrl } from '@/lib/utils';

interface StoreCardProps {
  store: {
    id: string;
    name: string;
    slug: string;
    description?: string;
    logo?: string;
    rating: number;
    totalReviews: number;
    city?: string;
    state?: string;
    _count?: { products: number };
  };
}

export function StoreCard({ store }: StoreCardProps) {
  return (
    <Link href={`/store/${store.slug}`}>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
            {store.logo ? (
              <Image src={getImageUrl(store.logo)} alt={store.name} width={56} height={56} className="object-cover w-full h-full" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary-100">
                <span className="text-primary-700 font-bold text-xl">{store.name.charAt(0)}</span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{store.name}</h3>
            {store.city && (
              <p className="text-sm text-gray-500">{store.city}, {store.state}</p>
            )}
            <div className="flex items-center gap-3 mt-1">
              {store.totalReviews > 0 && (
                <div className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-accent-500 text-accent-500" />
                  <span className="text-sm font-medium text-gray-700">{store.rating.toFixed(1)}</span>
                </div>
              )}
              {store._count && (
                <div className="flex items-center gap-1 text-gray-500">
                  <Package className="h-3.5 w-3.5" />
                  <span className="text-xs">{store._count.products} produtos</span>
                </div>
              )}
            </div>
          </div>
        </div>
        {store.description && (
          <p className="text-sm text-gray-600 mt-3 line-clamp-2">{store.description}</p>
        )}
      </div>
    </Link>
  );
}
