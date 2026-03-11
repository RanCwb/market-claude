'use client';

import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import toast from 'react-hot-toast';
import { useEffect } from 'react';
import Link from 'next/link';

export default function StoreSettingsPage() {
  const queryClient = useQueryClient();

  const { data: store, isLoading } = useQuery({
    queryKey: ['my-store'],
    queryFn: () => api.get('/stores/dashboard/my').then((r) => r.data),
  });

  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    if (store) reset({
      name: store.name,
      description: store.description || '',
      email: store.email || '',
      phone: store.phone || '',
      city: store.city || '',
      state: store.state || '',
    });
  }, [store, reset]);

  const { mutate: updateStore, isPending } = useMutation({
    mutationFn: (data: any) => api.patch('/stores', data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-store'] });
      toast.success('Loja atualizada!');
    },
    onError: () => toast.error('Erro ao atualizar loja'),
  });

  if (!store && !isLoading) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Você ainda não tem uma loja</h2>
        <p className="text-gray-500 mb-6">Crie sua loja para começar a vender</p>
        <Button onClick={() => toast('Criar loja - em breve')}>Criar Minha Loja</Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Minha Loja</h1>
        {store && (
          <Link href={`/store/${store.slug}`} className="text-primary-600 text-sm hover:underline">
            Ver página pública →
          </Link>
        )}
      </div>

      <Card>
        <CardHeader><CardTitle>Informações da Loja</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit((d) => updateStore(d))} className="space-y-4">
            <Input label="Nome da loja" {...register('name')} />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
              <textarea
                {...register('description')}
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Email" type="email" {...register('email')} />
              <Input label="Telefone" {...register('phone')} />
              <Input label="Cidade" {...register('city')} />
              <Input label="Estado" {...register('state')} />
            </div>
            <Button type="submit" loading={isPending}>Salvar</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
