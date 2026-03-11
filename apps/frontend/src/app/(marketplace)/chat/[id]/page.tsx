'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { io, Socket } from 'socket.io-client';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Send, ArrowLeft, Wifi, WifiOff } from 'lucide-react';
import Link from 'next/link';
import { getImageUrl } from '@/lib/utils';
import Image from 'next/image';

function getUserIdFromToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const token = sessionStorage.getItem('accessToken');
    if (!token) return null;
    return JSON.parse(atob(token.split('.')[1])).sub ?? null;
  } catch {
    return null;
  }
}

// Salva e lê mensagens no sessionStorage por conversa
function loadCachedMessages(convId: string): any[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(`chat_msgs_${convId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCachedMessages(convId: string, msgs: any[]) {
  if (typeof window === 'undefined') return;
  try {
    // Guarda apenas as últimas 200 mensagens para não estourar o sessionStorage
    const toSave = msgs.slice(-200);
    sessionStorage.setItem(`chat_msgs_${convId}`, JSON.stringify(toSave));
  } catch {}
}

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();

  const myUserId = useMemo(() => user?.id ?? getUserIdFromToken(), [user?.id]);

  // ── Estado das mensagens — inicializa do sessionStorage imediatamente ──
  const [messages, setMessages] = useState<any[]>(() => loadCachedMessages(id as string));
  const [input, setInput] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [connected, setConnected] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(messages.length === 0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didFetchRef = useRef(false);

  const scrollToBottom = useCallback(() => {
    const el = containerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  // Salva no sessionStorage sempre que mensagens mudam
  useEffect(() => {
    if (messages.length > 0) {
      saveCachedMessages(id as string, messages);
    }
  }, [messages, id]);

  // Scroll ao atualizar mensagens
  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  // ── Detalhes da conversa ──────────────────────────────────────────
  const { data: conversation } = useQuery({
    queryKey: ['conversation', id],
    queryFn: () => api.get(`/chat/conversations/${id}`).then((r) => r.data),
    enabled: !!myUserId,
    staleTime: 60_000,
  });

  const isStore = user?.role === 'STORE_OWNER' || user?.role === 'STORE_STAFF';
  const contact = isStore ? conversation?.customer : conversation?.store;
  const contactName: string = contact?.name ?? '';
  const contactAvatar: string | undefined = contact?.avatar ?? contact?.logo;

  // ── Busca histórico do banco UMA vez ao montar ────────────────────
  useEffect(() => {
    if (!myUserId || didFetchRef.current) return;
    didFetchRef.current = true;

    api.get(`/chat/conversations/${id}/messages`)
      .then((r) => {
        const apiMsgs: any[] = r.data?.data ?? [];
        if (apiMsgs.length === 0) return;

        setMessages((prev) => {
          // Mescla: API tem tudo do banco, mais WS temporárias que ainda não estão no banco
          const apiIds = new Set(apiMsgs.map((m) => m.id));
          const wsOnly = prev.filter((m) => !apiIds.has(m.id));
          return [...apiMsgs, ...wsOnly];
        });
        setTimeout(scrollToBottom, 60);
      })
      .catch(() => {/* mantém cache local em caso de erro de rede */})
      .finally(() => setLoadingHistory(false));
  }, [myUserId, id, scrollToBottom]);

  // ── WebSocket ─────────────────────────────────────────────────────
  const addMessage = useCallback((msg: any) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
  }, []);

  useEffect(() => {
    if (!myUserId) return;

    const token = sessionStorage.getItem('accessToken');
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';

    const ws = io(`${wsUrl}/chat`, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
    });

    ws.on('connect', () => {
      setConnected(true);
      ws.emit('join_conversation', { conversationId: id });
    });
    ws.on('disconnect', () => setConnected(false));
    ws.on('connect_error', () => setConnected(false));
    ws.on('receive_message', addMessage);
    ws.on('typing_start', () => setIsTyping(true));
    ws.on('typing_stop', () => setIsTyping(false));

    setSocket(ws);
    return () => { ws.disconnect(); };
  }, [id, myUserId, addMessage]);

  // ── Envio ─────────────────────────────────────────────────────────
  const sendMessage = () => {
    if (!input.trim() || !socket || !connected) return;
    socket.emit('send_message', { conversationId: id, content: input.trim() });
    socket.emit('typing_stop', { conversationId: id });
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    setInput('');
    inputRef.current?.focus();
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    if (!socket || !connected) return;
    socket.emit('typing_start', { conversationId: id });
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket?.emit('typing_stop', { conversationId: id });
    }, 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── Helpers ───────────────────────────────────────────────────────
  const formatTime = (date: string) =>
    new Date(date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  const formatDateLabel = (date: string) => {
    const d = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Hoje';
    if (d.toDateString() === yesterday.toDateString()) return 'Ontem';
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  };

  const grouped = useMemo(() => {
    const result: { date: string; items: any[] }[] = [];
    messages.forEach((msg) => {
      const label = formatDateLabel(msg.createdAt);
      const last = result[result.length - 1];
      if (last?.date === label) last.items.push(msg);
      else result.push({ date: label, items: [msg] });
    });
    return result;
  }, [messages]);

  // ── Render ────────────────────────────────────────────────────────
  return (
    <div
      className="flex flex-col bg-[#F0F2F5] overflow-hidden"
      style={{ height: 'calc(100vh - 4rem)' }}
    >
      {/* Header */}
      <div className="flex-shrink-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 shadow-sm">
        <Link href="/dashboard/chat" className="p-2 hover:bg-gray-100 rounded-full text-gray-500 hover:text-gray-700 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>

        <div className="w-10 h-10 rounded-full flex-shrink-0 overflow-hidden">
          {contactAvatar ? (
            <Image src={getImageUrl(contactAvatar)} alt={contactName} width={40} height={40} className="object-cover w-full h-full rounded-full" />
          ) : (
            <div className="w-full h-full rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">{contactName.charAt(0).toUpperCase() || '?'}</span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 leading-tight truncate">{contactName || 'Carregando...'}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            {connected ? (
              <>
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                <span className="text-xs text-emerald-600">{isTyping ? 'digitando...' : 'online'}</span>
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-pulse" />
                <span className="text-xs text-gray-400">conectando...</span>
              </>
            )}
          </div>
        </div>

        {connected
          ? <Wifi className="h-4 w-4 text-emerald-500 flex-shrink-0" />
          : <WifiOff className="h-4 w-4 text-gray-300 flex-shrink-0" />
        }
      </div>

      {/* Mensagens */}
      <div ref={containerRef} className="flex-1 overflow-y-auto px-4 py-4" style={{ overscrollBehavior: 'contain' }}>

        {/* Loading */}
        {loadingHistory && messages.length === 0 && (
          <div className="space-y-4 py-4">
            {[60, 80, 48, 72, 56].map((w, i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                <div className={`h-10 rounded-2xl bg-gray-200 animate-pulse`} style={{ width: `${w * 3}px` }} />
              </div>
            ))}
          </div>
        )}

        {/* Vazio */}
        {!loadingHistory && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 select-none">
            <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center text-3xl">👋</div>
            <p className="font-semibold text-gray-600">Inicie a conversa</p>
            <p className="text-sm text-gray-400 text-center">Diga olá para {contactName || '...'}!</p>
          </div>
        )}

        {/* Mensagens */}
        {grouped.map((group) => (
          <div key={group.date}>
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-[11px] text-gray-400 bg-[#F0F2F5] px-3 whitespace-nowrap">{group.date}</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <div className="space-y-0.5">
              {group.items.map((msg, i) => {
                const isMine = msg.senderId === myUserId || msg.sender?.id === myUserId;
                const senderName = isMine ? (user?.name ?? 'Você') : (msg.sender?.name ?? contactName);
                const nextMsg = group.items[i + 1];
                const prevMsg = group.items[i - 1];
                const isSameNext = nextMsg?.senderId === msg.senderId;
                const isSamePrev = prevMsg?.senderId === msg.senderId;

                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${isMine ? 'flex-row-reverse' : 'flex-row'} ${isSameNext ? 'mb-0.5' : 'mb-4'}`}
                  >
                    {/* Avatar — só na última do bloco */}
                    <div className="w-8 flex-shrink-0">
                      {!isMine && !isSameNext && (
                        <div className="w-8 h-8 rounded-full overflow-hidden">
                          {contactAvatar ? (
                            <Image src={getImageUrl(contactAvatar)} alt="" width={32} height={32} className="object-cover w-full h-full" />
                          ) : (
                            <div className="w-full h-full rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center">
                              <span className="text-white text-[10px] font-bold">{senderName.charAt(0).toUpperCase()}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Balão */}
                    <div className={`flex flex-col max-w-[72%] ${isMine ? 'items-end' : 'items-start'}`}>
                      {/* Nome + hora (só na 1ª do bloco) */}
                      {!isSamePrev && (
                        <div className={`flex items-baseline gap-2 mb-1 px-1 ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
                          <span className="text-[11px] font-semibold text-gray-700">{isMine ? 'Você' : senderName}</span>
                          <span className="text-[10px] text-gray-400">{formatTime(msg.createdAt)}</span>
                        </div>
                      )}

                      <div className={`
                        px-4 py-2.5 text-sm leading-relaxed shadow-sm break-words
                        ${isMine
                          ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-sm'
                          : 'bg-white text-gray-900 rounded-2xl rounded-tl-sm border border-gray-100'
                        }
                      `}>
                        {msg.content}
                      </div>

                      {isMine && !isSameNext && (
                        <span className="text-[10px] text-gray-400 mt-0.5 px-1">
                          {msg.isRead ? '✓✓ lido' : '✓ enviado'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Digitando */}
        {isTyping && (
          <div className="flex items-end gap-2 mt-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex-shrink-0 flex items-center justify-center">
              <span className="text-white text-[10px] font-bold">{contactName.charAt(0).toUpperCase()}</span>
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
              <div className="flex gap-1 items-center h-3">
                {[0, 150, 300].map((d) => (
                  <span key={d} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
                ))}
              </div>
            </div>
          </div>
        )}

        <div id="bottom" />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 bg-white border-t border-gray-100 px-4 py-3">
        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2.5">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Mensagem..."
            className="flex-1 bg-transparent text-sm text-gray-900 placeholder-gray-400 outline-none"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || !connected}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-indigo-600 text-white transition-colors hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex-shrink-0"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
