import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export function useProducts(filters?: {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  storeId?: string;
  minPrice?: number;
  maxPrice?: number;
}) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () =>
      api.get('/products', { params: filters }).then((r) => r.data),
  });
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => api.get('/products/featured').then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });
}

export function useProduct(storeSlug: string, productSlug: string) {
  return useQuery({
    queryKey: ['product', storeSlug, productSlug],
    queryFn: () => api.get(`/products/${storeSlug}/${productSlug}`).then((r) => r.data),
    enabled: !!storeSlug && !!productSlug,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => api.post('/products', data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Produto criado com sucesso!');
    },
    onError: () => toast.error('Erro ao criar produto'),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      api.patch(`/products/${id}`, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Produto atualizado!');
    },
    onError: () => toast.error('Erro ao atualizar produto'),
  });
}
