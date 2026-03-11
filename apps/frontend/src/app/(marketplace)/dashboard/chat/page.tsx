'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

export default function ChatListPage() {
  const { user } = useAuthStore();

  const { data: conversations, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => api.get('/chat/conversations').then((r) => r.data),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Conversas</h1>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : conversations?.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <MessageCircle className="h-12 w-12 mx-auto mb-3" />
          <p>Nenhuma conversa ainda</p>
        </div>
      ) : (
        <div className="space-y-2">
          {conversations?.map((conv: any) => {
            const isStore = user?.role === 'STORE_OWNER' || user?.role === 'STORE_STAFF';
            const name = isStore ? conv.customer?.name : conv.store?.name;
            const lastMessage = conv.messages?.[0];

            return (
              <Link key={conv.id} href={`/chat/${conv.id}`}>
                <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4 hover:shadow-sm transition-shadow cursor-pointer">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-primary-700 font-semibold">{name?.charAt(0)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{name}</p>
                    {lastMessage && (
                      <p className="text-sm text-gray-500 truncate">{lastMessage.content}</p>
                    )}
                  </div>
                  {lastMessage && (
                    <p className="text-xs text-gray-400 flex-shrink-0">
                      {formatRelativeTime(lastMessage.createdAt)}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
