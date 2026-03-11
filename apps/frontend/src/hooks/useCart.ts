import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useCartStore } from '@/store/cart.store';
import { useAuthStore } from '@/store/auth.store';
import toast from 'react-hot-toast';
import { useEffect } from 'react';

export function useCart() {
  const { isAuthenticated } = useAuthStore();
  const { setCart } = useCartStore();

  const query = useQuery({
    queryKey: ['cart'],
    queryFn: () => api.get('/cart').then((r) => r.data),
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (query.data) setCart(query.data);
  }, [query.data, setCart]);

  return query;
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { productId: string; quantity?: number }) =>
      api.post('/cart/items', data).then((r) => r.data),
    onSuccess: (data) => {
      queryClient.setQueryData(['cart'], data);
      toast.success('Adicionado ao carrinho!');
    },
    onError: () => toast.error('Erro ao adicionar ao carrinho'),
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      api.patch(`/cart/items/${id}`, { quantity }).then((r) => r.data),
    onSuccess: (data) => queryClient.setQueryData(['cart'], data),
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/cart/items/${id}`).then((r) => r.data),
    onSuccess: (data) => {
      queryClient.setQueryData(['cart'], data);
      toast.success('Item removido');
    },
  });
}
