'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRegister } from '@/hooks/useAuth';

const schema = z.object({
  name: z.string().min(2, 'Nome muito curto'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  phone: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const { mutate: register, isPending } = useRegister();
  const { register: formRegister, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">A</span>
            </div>
            <span className="font-bold text-2xl text-gray-900">
              Achou<span className="text-primary-600">Aqui</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-6">Crie sua conta</h1>
          <p className="text-gray-500 mt-2">Grátis e leva menos de 1 minuto</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit((data) => register(data))} className="space-y-5">
            <Input label="Nome completo" placeholder="João Silva" error={errors.name?.message} {...formRegister('name')} />
            <Input label="Email" type="email" placeholder="seu@email.com" error={errors.email?.message} {...formRegister('email')} />
            <Input label="Senha" type="password" placeholder="••••••••" error={errors.password?.message} {...formRegister('password')} />
            <Input label="Telefone (opcional)" placeholder="+55 11 99999-9999" {...formRegister('phone')} />

            <Button type="submit" className="w-full" size="lg" loading={isPending}>
              Criar conta grátis
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Já tem uma conta?{' '}
              <Link href="/login" className="text-primary-600 font-medium hover:underline">Entrar</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
