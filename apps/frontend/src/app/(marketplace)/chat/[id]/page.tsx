'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { io, Socket } from 'socket.io-client';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { Send, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { formatRelativeTime } from '@/lib/utils';

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: initialMessages } = useQuery({
    queryKey: ['messages', id],
    queryFn: () => api.get(`/chat/conversations/${id}/messages`).then((r) => r.data),
  });

  useEffect(() => {
    if (initialMessages?.data) setMessages(initialMessages.data);
  }, [initialMessages]);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const ws = io(`${process.env.NEXT_PUBLIC_WS_URL}/chat`, {
      auth: { token },
      transports: ['websocket'],
    });

    ws.emit('join_conversation', { conversationId: id });

    ws.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    ws.on('typing_start', () => setIsTyping(true));
    ws.on('typing_stop', () => setIsTyping(false));

    setSocket(ws);
    return () => { ws.disconnect(); };
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim() || !socket) return;
    socket.emit('send_message', { conversationId: id, content: input.trim() });
    setInput('');
  };

  return (
    <div className="container-marketplace py-4 max-w-3xl">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-120px)]">
        {/* Header */}
        <div className="border-b border-gray-100 px-6 py-4 flex items-center gap-3">
          <Link href="/dashboard/chat" className="text-gray-400 hover:text-gray-600">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <p className="font-semibold text-gray-900">Conversa</p>
            {isTyping && <p className="text-xs text-primary-500">digitando...</p>}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${
                  msg.senderId === user?.id
                    ? 'bg-primary-600 text-white rounded-br-sm'
                    : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                }`}
              >
                <p>{msg.content}</p>
                <p className={`text-xs mt-1 ${msg.senderId === user?.id ? 'text-primary-200' : 'text-gray-400'}`}>
                  {formatRelativeTime(msg.createdAt)}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-100 px-4 py-3 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            onFocus={() => socket?.emit('typing_start', { conversationId: id })}
            onBlur={() => socket?.emit('typing_stop', { conversationId: id })}
            placeholder="Digite uma mensagem..."
            className="flex-1 border border-gray-200 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <Button onClick={sendMessage} size="icon" disabled={!input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
