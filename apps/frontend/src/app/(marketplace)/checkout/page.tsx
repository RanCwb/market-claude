'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCartStore } from '@/store/cart.store';
import { formatCurrency } from '@/lib/utils';

const schema = z.object({
  street: z.string().min(1, 'Obrigatório'),
  number: z.string().min(1, 'Obrigatório'),
  complement: z.string().optional(),
  neighborhood: z.string().min(1, 'Obrigatório'),
  city: z.string().min(1, 'Obrigatório'),
  state: z.string().min(2, 'Obrigatório'),
  zipCode: z.string().min(8, 'CEP inválido'),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function CheckoutPage() {
  const { items, total, clearCart } = useCartStore();
  const router = useRouter();

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { mutate: checkout, isPending } = useMutation({
    mutationFn: (data: FormData) => api.post('/orders/checkout', data).then((r) => r.data),
    onSuccess: () => {
      clearCart();
      toast.success('Pedido realizado com sucesso!');
      router.push('/dashboard/orders');
    },
    onError: () => toast.error('Erro ao finalizar pedido'),
  });

  return (
    <div className="container-marketplace py-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Finalizar Compra</h1>

      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3">
          <form onSubmit={handleSubmit((d) => checkout(d))} className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Endereço de entrega</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Input label="Rua / Avenida" error={errors.street?.message} {...register('street')} />
                </div>
                <Input label="Número" error={errors.number?.message} {...register('number')} />
                <Input label="Complemento" {...register('complement')} />
                <Input label="Bairro" error={errors.neighborhood?.message} {...register('neighborhood')} />
                <Input label="CEP" error={errors.zipCode?.message} {...register('zipCode')} />
                <Input label="Cidade" error={errors.city?.message} {...register('city')} />
                <Input label="Estado (UF)" error={errors.state?.message} {...register('state')} />
                <div className="col-span-2">
                  <Input label="Observações (opcional)" {...register('notes')} />
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full" size="lg" loading={isPending}>
              Confirmar Pedido — {formatCurrency(total)}
            </Button>
          </form>
        </div>

        {/* Order summary */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-100 p-6 sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-4">Seu pedido</h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600 line-clamp-1 flex-1 mr-2">{item.product.name} × {item.quantity}</span>
                  <span className="font-medium">{formatCurrency(Number(item.product.price) * item.quantity)}</span>
                </div>
              ))}
              <div className="border-t pt-3 flex justify-between font-bold">
                <span>Total</span>
                <span className="text-primary-600">{formatCurrency(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
