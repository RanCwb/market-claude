import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';

export function useLogin() {
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      api.post('/auth/login', data).then((r) => r.data),
    onSuccess: (data) => {
      setAuth(data.user, data.tokens);
      toast.success(`Bem-vindo, ${data.user.name}!`);

      const role = data.user.role;
      if (role === 'SUPER_ADMIN') router.push('/admin');
      else if (role === 'STORE_OWNER' || role === 'STORE_STAFF') router.push('/dashboard');
      else router.push('/');
    },
    onError: () => toast.error('Email ou senha inválidos'),
  });
}

export function useRegister() {
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: { name: string; email: string; password: string; phone?: string }) =>
      api.post('/auth/register', data).then((r) => r.data),
    onSuccess: (data) => {
      setAuth(data.user, data.tokens);
      toast.success('Conta criada com sucesso!');
      router.push('/');
    },
    onError: (error: any) =>
      toast.error(error.response?.data?.message || 'Erro ao criar conta'),
  });
}

export function useLogout() {
  const { logout } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: () => api.post('/auth/logout').then((r) => r.data),
    onSettled: () => {
      logout();
      router.push('/');
      toast.success('Até logo!');
    },
  });
}

export function useCurrentUser() {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: ['me'],
    queryFn: () => api.get('/auth/me').then((r) => r.data),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  });
}
