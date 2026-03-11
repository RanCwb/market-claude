'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart, useUpdateCartItem, useRemoveCartItem } from '@/hooks/useCart';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, getImageUrl } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const { data: cart, isLoading } = useCart();
  const { mutate: updateItem } = useUpdateCartItem();
  const { mutate: removeItem } = useRemoveCartItem();
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  if (!isAuthenticated) {
    return (
      <div className="container-marketplace py-16 text-center">
        <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-700 mb-2">Faça login para ver seu carrinho</h2>
        <Link href="/login"><Button className="mt-4">Entrar</Button></Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container-marketplace py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  const items = cart?.items || [];

  if (items.length === 0) {
    return (
      <div className="container-marketplace py-16 text-center">
        <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-700 mb-2">Seu carrinho está vazio</h2>
        <p className="text-gray-500 mb-6">Explore o marketplace e adicione produtos ao carrinho</p>
        <Link href="/marketplace"><Button>Explorar produtos</Button></Link>
      </div>
    );
  }

  return (
    <div className="container-marketplace py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Meu Carrinho ({items.length} itens)</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item: any) => (
            <div key={item.id} className="bg-white rounded-xl border border-gray-100 p-4 flex gap-4">
              <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
                <Image
                  src={getImageUrl(item.product.images?.[0]?.url)}
                  alt={item.product.name}
                  fill
                  className="object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <Link href={`/product/${item.product.store?.slug}/${item.product.slug}`} className="font-medium text-gray-900 hover:text-primary-600 line-clamp-1">
                  {item.product.name}
                </Link>
                <p className="text-sm text-gray-500">{item.product.store?.name}</p>
                <p className="font-bold text-primary-600 mt-1">{formatCurrency(Number(item.product.price))}</p>
              </div>

              <div className="flex flex-col items-end gap-3">
                <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-2 border border-gray-200 rounded-lg">
                  <button
                    onClick={() => updateItem({ id: item.id, quantity: item.quantity - 1 })}
                    className="p-1.5 hover:bg-gray-50 rounded-l-lg"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                  <button
                    onClick={() => updateItem({ id: item.id, quantity: item.quantity + 1 })}
                    className="p-1.5 hover:bg-gray-50 rounded-r-lg"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 h-fit sticky top-24">
          <h2 className="font-bold text-gray-900 text-lg mb-6">Resumo do pedido</h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal ({items.length} itens)</span>
              <span>{formatCurrency(cart?.total || 0)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Frete</span>
              <span className="text-green-600">Grátis</span>
            </div>
            <div className="border-t pt-3 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary-600">{formatCurrency(cart?.total || 0)}</span>
            </div>
          </div>

          <Button className="w-full mt-6" size="lg" onClick={() => router.push('/checkout')}>
            Finalizar Compra <ArrowRight className="ml-2 h-4 w-4" />
          </Button>

          <Link href="/marketplace" className="block text-center text-sm text-gray-500 hover:text-primary-600 mt-4">
            Continuar comprando
          </Link>
        </div>
      </div>
    </div>
  );
}
