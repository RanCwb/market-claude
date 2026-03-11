'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, Package, ShoppingBag, MessageCircle,
  FileText, Users, Settings, BarChart3, Store,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Visão Geral' },
  { href: '/dashboard/products', icon: Package, label: 'Produtos' },
  { href: '/dashboard/orders', icon: ShoppingBag, label: 'Pedidos' },
  { href: '/dashboard/posts', icon: FileText, label: 'Posts' },
  { href: '/dashboard/chat', icon: MessageCircle, label: 'Chat' },
  { href: '/dashboard/team', icon: Users, label: 'Equipe' },
  { href: '/dashboard/store', icon: Store, label: 'Minha Loja' },
  { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
  { href: '/dashboard/profile', icon: Settings, label: 'Perfil' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Aguarda hydration do Zustand antes de redirecionar
    if (!_hasHydrated) return;
    if (!isAuthenticated) router.push('/login');
  }, [_hasHydrated, isAuthenticated, router]);

  // Spinner enquanto lê o localStorage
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

  if (!isAuthenticated) return null;

  const isStore = user?.role === 'STORE_OWNER' || user?.role === 'STORE_STAFF';
  const filteredNav = isStore
    ? navItems
    : navItems.filter((n) => ['/dashboard/orders', '/dashboard/profile'].includes(n.href));

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-64px)] fixed hidden lg:block">
          <nav className="p-4 space-y-1">
            {filteredNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  pathname === item.href
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1 lg:ml-64 p-6 min-h-[calc(100vh-64px)]">
          {children}
        </main>
      </div>
    </div>
  );
}
