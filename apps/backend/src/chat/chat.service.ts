import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async getOrCreateConversation(customerId: string, storeId: string) {
    const store = await this.prisma.store.findUnique({ where: { id: storeId } });
    if (!store) throw new NotFoundException('Store not found');

    const existing = await this.prisma.conversation.findUnique({
      where: { customerId_storeId: { customerId, storeId } },
      include: {
        store: { select: { id: true, name: true, slug: true, logo: true } },
        customer: { select: { id: true, name: true, avatar: true } },
        messages: { take: 1, orderBy: { createdAt: 'desc' } },
      },
    });

    if (existing) return existing;

    return this.prisma.conversation.create({
      data: { customerId, storeId },
      include: {
        store: { select: { id: true, name: true, slug: true, logo: true } },
        customer: { select: { id: true, name: true, avatar: true } },
      },
    });
  }

  async getMyConversations(userId: string, role: string) {
    if (role === 'CUSTOMER') {
      return this.prisma.conversation.findMany({
        where: { customerId: userId, isArchived: false },
        include: {
          store: { select: { id: true, name: true, slug: true, logo: true } },
          messages: { take: 1, orderBy: { createdAt: 'desc' } },
          _count: { select: { messages: true } },
        },
        orderBy: { updatedAt: 'desc' },
      });
    }

    // Store owner/staff
    const store = await this.prisma.store.findFirst({
      where: { OR: [{ ownerId: userId }, { storeUsers: { some: { userId } } }] },
    });
    if (!store) return [];

    return this.prisma.conversation.findMany({
      where: { storeId: store.id, isArchived: false },
      include: {
        customer: { select: { id: true, name: true, avatar: true } },
        messages: { take: 1, orderBy: { createdAt: 'desc' } },
        _count: { select: { messages: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getConversationById(conversationId: string, userId: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        store: { select: { id: true, name: true, slug: true, logo: true } },
        customer: { select: { id: true, name: true, avatar: true } },
      },
    });

    if (!conversation) throw new NotFoundException('Conversation not found');

    // Verifica se o usuário tem acesso
    if (conversation.customerId !== userId) {
      const store = await this.prisma.store.findFirst({
        where: { id: conversation.storeId, OR: [{ ownerId: userId }, { storeUsers: { some: { userId } } }] },
      });
      if (!store) throw new ForbiddenException('Access denied');
    }

    return conversation;
  }

  async getMessages(conversationId: string, userId: string, page = 1, limit = 50) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) throw new NotFoundException('Conversation not found');
    if (conversation.customerId !== userId) {
      const store = await this.prisma.store.findFirst({
        where: { id: conversation.storeId, OR: [{ ownerId: userId }, { storeUsers: { some: { userId } } }] },
      });
      if (!store) throw new ForbiddenException('Access denied');
    }

    const skip = (page - 1) * limit;
    const [messages, total] = await Promise.all([
      this.prisma.message.findMany({
        where: { conversationId },
        skip,
        take: limit,
        include: { sender: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.message.count({ where: { conversationId } }),
    ]);

    // Mark messages as read
    await this.prisma.message.updateMany({
      where: { conversationId, senderId: { not: userId }, isRead: false },
      data: { isRead: true },
    });

    return { data: messages.reverse(), total, page, limit };
  }

  async sendMessage(conversationId: string, senderId: string, content: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) throw new NotFoundException('Conversation not found');

    const message = await this.prisma.message.create({
      data: { conversationId, senderId, content },
      include: { sender: { select: { id: true, name: true, avatar: true } } },
    });

    // Update conversation updatedAt
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return message;
  }
}
