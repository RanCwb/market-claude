'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { MessageCircle, Search } from 'lucide-react';
import { formatRelativeTime, getImageUrl } from '@/lib/utils';
import Image from 'next/image';
import { useState } from 'react';

export default function ChatListPage() {
  const { user } = useAuthStore();
  const isStore = user?.role === 'STORE_OWNER' || user?.role === 'STORE_STAFF';
  const [search, setSearch] = useState('');

  const { data: conversations, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => api.get('/chat/conversations').then((r) => r.data),
    refetchInterval: 10000, // Atualiza a cada 10s
  });

  const filtered = conversations?.filter((conv: any) => {
    const name = isStore ? conv.customer?.name : conv.store?.name;
    return name?.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="flex flex-col h-[calc(100vh-80px)]">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Conversas</h1>
        {!isStore && (
          <p className="text-sm text-gray-500 mt-1">
            Inicie um chat visitando a página de uma{' '}
            <Link href="/stores" className="text-indigo-600 hover:underline font-medium">
              loja
            </Link>
            .
          </p>
        )}
      </div>

      {/* Search */}
      {conversations?.length > 0 && (
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar conversa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400"
          />
        </div>
      )}

      {/* Lista */}
      <div className="flex-1 overflow-y-auto -mx-1 px-1">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-[72px] rounded-2xl" />
            ))}
          </div>
        ) : !filtered?.length ? (
          <div className="flex flex-col items-center justify-center h-full py-16 text-gray-400 gap-3">
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center">
              <MessageCircle className="h-8 w-8 text-gray-300" />
            </div>
            <p className="font-medium text-gray-500">
              {search ? 'Nenhum resultado' : 'Nenhuma conversa ainda'}
            </p>
            {!isStore && !search && (
              <p className="text-sm text-center max-w-xs">
                Visite uma{' '}
                <Link href="/stores" className="text-indigo-600 hover:underline">
                  loja
                </Link>{' '}
                e clique em &quot;Chat&quot; para começar.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            {filtered.map((conv: any) => {
              const name = isStore ? conv.customer?.name : conv.store?.name;
              const avatar = isStore ? conv.customer?.avatar : conv.store?.logo;
              const lastMessage = conv.messages?.[0];

              return (
                <Link key={conv.id} href={`/chat/${conv.id}`}>
                  <div className="flex items-center gap-3 px-3 py-3 rounded-2xl hover:bg-gray-100 transition-colors cursor-pointer group">
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full flex-shrink-0 overflow-hidden ring-2 ring-white shadow-sm">
                      {avatar ? (
                        <Image
                          src={getImageUrl(avatar)}
                          alt={name ?? ''}
                          width={48}
                          height={48}
                          className="object-cover w-full h-full"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-400 to-purple-500">
                          <span className="text-white font-bold">{name?.charAt(0)?.toUpperCase()}</span>
                        </div>
                      )}
                    </div>

                    {/* Conteúdo */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-semibold text-gray-900 truncate">{name ?? 'Contato'}</p>
                        {lastMessage && (
                          <span className="text-[11px] text-gray-400 flex-shrink-0">
                            {formatRelativeTime(lastMessage.createdAt)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 truncate mt-0.5">
                        {lastMessage ? lastMessage.content : (
                          <span className="italic text-gray-400">Sem mensagens</span>
                        )}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
