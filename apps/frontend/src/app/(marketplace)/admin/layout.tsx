'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, Users, Store, Package,
  ShoppingBag, FileText, Star,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils';

const adminNav = [
  { href: '/admin', icon: LayoutDashboard, label: 'Visão Geral' },
  { href: '/admin/users', icon: Users, label: 'Usuários' },
  { href: '/admin/stores', icon: Store, label: 'Lojas' },
  { href: '/admin/orders', icon: ShoppingBag, label: 'Pedidos' },
  { href: '/admin/products', icon: Package, label: 'Produtos' },
  { href: '/admin/posts', icon: FileText, label: 'Posts' },
  { href: '/admin/reviews', icon: Star, label: 'Avaliações' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Aguarda o Zustand terminar de ler o sessionStorage antes de redirecionar
    if (!_hasHydrated) return;
    if (!isAuthenticated || user?.role !== 'SUPER_ADMIN') {
      router.push('/login');
    }
  }, [_hasHydrated, isAuthenticated, user, router]);

  // Enquanto hidrata, mostra tela em branco (evita flash de redirect)
  if (!_hasHydrated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'SUPER_ADMIN') return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <aside className="w-64 bg-gray-900 min-h-[calc(100vh-64px)] fixed top-16 hidden lg:block">
          <div className="p-4 border-b border-gray-700">
            <h2 className="text-white font-semibold text-sm">Admin Panel</h2>
            <p className="text-gray-400 text-xs">AchouAqui Platform</p>
          </div>
          <nav className="p-4 space-y-1">
            {adminNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  pathname === item.href
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white',
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1 lg:ml-64 p-6">
          {children}
        </main>
      </div>
    </div>
  );

}
