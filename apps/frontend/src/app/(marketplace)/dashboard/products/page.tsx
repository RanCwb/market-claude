'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils';
import { Plus, Edit, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { getImageUrl } from '@/lib/utils';
import toast from 'react-hot-toast';
import { ProductFormModal } from '@/components/dashboard/ProductFormModal';

const STATUS_VARIANTS: Record<string, any> = {
  ACTIVE: 'success', INACTIVE: 'outline', DRAFT: 'warning', OUT_OF_STOCK: 'destructive',
};
const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Ativo', INACTIVE: 'Inativo', DRAFT: 'Rascunho', OUT_OF_STOCK: 'Sem estoque',
};

export default function ProductsManagePage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  const { data: store } = useQuery({
    queryKey: ['my-store'],
    queryFn: () => api.get('/stores/dashboard/my').then((r) => r.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['store-products', store?.id],
    queryFn: () => api.get('/products', { params: { storeId: store?.id, limit: 50 } }).then((r) => r.data),
    enabled: !!store?.id,
  });

  const { mutate: deleteProduct } = useMutation({
    mutationFn: (id: string) => api.delete(`/products/${id}`).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['store-products'] });
      toast.success('Produto desativado');
    },
  });

  const openCreate = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEdit = (product: any) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingProduct(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Meus Produtos</h1>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" /> Novo Produto
        </Button>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.data?.map((product: any) => (
            <Card key={product.id}>
              <CardContent className="p-0">
                <div className="relative h-40 bg-gray-50 rounded-t-xl overflow-hidden">
                  <Image
                    src={getImageUrl(product.images?.[0]?.url)}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-medium text-gray-900 line-clamp-1 flex-1">{product.name}</h3>
                    <Badge variant={STATUS_VARIANTS[product.status]}>{STATUS_LABELS[product.status]}</Badge>
                  </div>
                  <p className="text-lg font-bold text-primary-600 mt-1">{formatCurrency(Number(product.price))}</p>
                  <p className="text-sm text-gray-500">Estoque: {product.stock}</p>
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => openEdit(product)}>
                      <Edit className="h-3.5 w-3.5 mr-1.5" /> Editar
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => deleteProduct(product.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {!data?.data?.length && (
            <div className="col-span-3 text-center py-12 text-gray-400">
              <p className="mb-4">Você ainda não tem produtos.</p>
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4 mr-2" /> Criar primeiro produto
              </Button>
            </div>
          )}
        </div>
      )}

      {modalOpen && (
        <ProductFormModal
          product={editingProduct}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
