'use client';

import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import toast from 'react-hot-toast';
import { useEffect } from 'react';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: '',
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      state: '',
      zipCode: '',
    },
  });

  const { mutate: updateProfile, isPending } = useMutation({
    mutationFn: (data: any) => api.patch('/users/profile', data).then((r) => r.data),
    onSuccess: (data) => {
      updateUser(data);
      toast.success('Perfil atualizado!');
    },
    onError: () => toast.error('Erro ao atualizar perfil'),
  });

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Meu Perfil</h1>

      <Card>
        <CardHeader>
          <CardTitle>Informações pessoais</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit((d) => updateProfile(d))} className="space-y-4">
            <Input label="Nome completo" {...register('name')} />
            <Input label="Telefone" {...register('phone')} />

            <h3 className="font-medium text-gray-700 pt-2">Endereço</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2"><Input label="Rua" {...register('street')} /></div>
              <Input label="Número" {...register('number')} />
              <Input label="Complemento" {...register('complement')} />
              <Input label="Bairro" {...register('neighborhood')} />
              <Input label="CEP" {...register('zipCode')} />
              <Input label="Cidade" {...register('city')} />
              <Input label="Estado (UF)" {...register('state')} />
            </div>

            <Button type="submit" loading={isPending}>Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
