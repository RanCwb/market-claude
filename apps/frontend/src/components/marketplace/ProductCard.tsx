import Link from 'next/link';
import Image from 'next/image';
import { Star, ShoppingCart, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, getImageUrl, cn } from '@/lib/utils';
import { useAddToCart } from '@/hooks/useCart';
import { useAuthStore } from '@/store/auth.store';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    comparePrice?: number;
    rating: number;
    totalReviews: number;
    stock: number;
    featured?: boolean;
    images: { url: string; isPrimary: boolean }[];
    store: { name: string; slug: string };
    category: { name: string; slug: string };
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const { mutate: addToCart, isPending } = useAddToCart();
  const { isAuthenticated } = useAuthStore();

  const image = product.images.find((i) => i.isPrimary) || product.images[0];
  const price = Number(product.price);
  const comparePrice = product.comparePrice ? Number(product.comparePrice) : null;
  const discount = comparePrice ? Math.round(((comparePrice - price) / comparePrice) * 100) : 0;
  const storeSlug = product.store?.slug ?? '';

  return (
    <div className="product-card group relative">
      {/* Discount badge */}
      {discount > 0 && (
        <div className="absolute top-3 left-3 z-10">
          <Badge variant="destructive" className="text-xs font-bold">
            -{discount}%
          </Badge>
        </div>
      )}

      {/* Product image */}
      <Link href={`/product/${storeSlug}/${product.slug}`}>
        <div className="relative overflow-hidden aspect-square bg-gray-50">
          <Image
            src={getImageUrl(image?.url)}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        </div>
      </Link>

      <div className="p-4">
        {/* Store name */}
        {product.store && (
          <Link href={`/store/${storeSlug}`} className="text-xs text-gray-500 hover:text-primary-600 transition-colors">
            {product.store.name}
          </Link>
        )}

        {/* Product name */}
        <Link href={`/product/${storeSlug}/${product.slug}`}>
          <h3 className="font-medium text-gray-900 text-sm mt-1 line-clamp-2 hover:text-primary-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        {product.totalReviews > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <Star className="h-3 w-3 fill-accent-500 text-accent-500" />
            <span className="text-xs text-gray-600 font-medium">{Number(product.rating).toFixed(1)}</span>
            <span className="text-xs text-gray-400">({product.totalReviews})</span>
          </div>
        )}

        {/* Price */}
        <div className="mt-2">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-gray-900">{formatCurrency(price)}</span>
            {comparePrice && (
              <span className="text-sm text-gray-400 line-through">{formatCurrency(comparePrice)}</span>
            )}
          </div>
        </div>

        {/* Add to cart */}
        <Button
          size="sm"
          className="w-full mt-3"
          onClick={() => addToCart({ productId: product.id, quantity: 1 })}
          loading={isPending}
          disabled={product.stock === 0}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          {product.stock === 0 ? 'Sem estoque' : 'Adicionar'}
        </Button>
      </div>
    </div>
  );
}
