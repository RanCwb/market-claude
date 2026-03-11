import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import slugify from 'slugify';

@Injectable()
export class StoresService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateStoreDto) {
    const existing = await this.prisma.store.findUnique({ where: { ownerId: userId } });
    if (existing) throw new ConflictException('You already have a store');

    const slug = slugify(dto.name, { lower: true, strict: true });
    const slugExists = await this.prisma.store.findUnique({ where: { slug } });
    const finalSlug = slugExists ? `${slug}-${Date.now()}` : slug;

    const store = await this.prisma.store.create({
      data: { ...dto, slug: finalSlug, ownerId: userId },
    });

    // Add owner as STORE_OWNER in StoreUser
    await this.prisma.storeUser.create({
      data: { storeId: store.id, userId, role: 'STORE_OWNER' },
    });

    // Update user role
    await this.prisma.user.update({
      where: { id: userId },
      data: { role: 'STORE_OWNER' },
    });

    return store;
  }

  async findAll(page = 1, limit = 20, search?: string) {
    const skip = (page - 1) * limit;
    const where = {
      status: 'ACTIVE' as const,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [stores, total] = await Promise.all([
      this.prisma.store.findMany({
        where,
        skip,
        take: limit,
        include: { _count: { select: { products: true } } },
        orderBy: { rating: 'desc' },
      }),
      this.prisma.store.count({ where }),
    ]);

    return { data: stores, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findBySlug(slug: string) {
    const store = await this.prisma.store.findUnique({
      where: { slug },
      include: {
        _count: { select: { products: true, posts: true } },
        products: {
          where: { status: 'ACTIVE' },
          take: 8,
          include: {
            images: { where: { isPrimary: true }, take: 1 },
            store: { select: { id: true, name: true, slug: true } },
            category: { select: { id: true, name: true, slug: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        posts: {
          where: { status: 'PUBLISHED' },
          take: 5,
          orderBy: { publishedAt: 'desc' },
        },
      },
    });

    if (!store) throw new NotFoundException('Store not found');
    return store;
  }

  async findMyStore(userId: string) {
    const store = await this.prisma.store.findUnique({
      where: { ownerId: userId },
      include: {
        _count: { select: { products: true, orders: true, conversations: true } },
        storeUsers: { include: { user: { select: { id: true, name: true, email: true, avatar: true, role: true } } } },
      },
    });

    if (!store) throw new NotFoundException('You do not have a store yet');
    return store;
  }

  async update(userId: string, dto: UpdateStoreDto) {
    const store = await this.prisma.store.findUnique({ where: { ownerId: userId } });
    if (!store) throw new NotFoundException('Store not found');

    return this.prisma.store.update({
      where: { id: store.id },
      data: dto,
    });
  }

  async addTeamMember(ownerId: string, memberEmail: string, role: 'STORE_STAFF') {
    const store = await this.prisma.store.findUnique({ where: { ownerId } });
    if (!store) throw new NotFoundException('Store not found');

    const member = await this.prisma.user.findUnique({ where: { email: memberEmail } });
    if (!member) throw new NotFoundException('User not found');

    const existing = await this.prisma.storeUser.findUnique({
      where: { storeId_userId: { storeId: store.id, userId: member.id } },
    });
    if (existing) throw new ConflictException('User is already a team member');

    await this.prisma.storeUser.create({
      data: { storeId: store.id, userId: member.id, role },
    });

    await this.prisma.user.update({
      where: { id: member.id },
      data: { role: 'STORE_STAFF' },
    });

    return { message: 'Team member added successfully' };
  }

  async removeTeamMember(ownerId: string, memberId: string) {
    const store = await this.prisma.store.findUnique({ where: { ownerId } });
    if (!store) throw new NotFoundException('Store not found');

    await this.prisma.storeUser.delete({
      where: { storeId_userId: { storeId: store.id, userId: memberId } },
    });

    return { message: 'Team member removed' };
  }

  async getStoreReviews(slug: string, page = 1, limit = 10) {
    const store = await this.prisma.store.findUnique({ where: { slug } });
    if (!store) throw new NotFoundException('Store not found');

    const p = Number(page) || 1;
    const l = Number(limit) || 10;
    const skip = (p - 1) * l;

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where: { product: { storeId: store.id } },
        skip,
        take: l,
        include: {
          customer: { select: { id: true, name: true, avatar: true } },
          product: { select: { id: true, name: true, slug: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.review.count({ where: { product: { storeId: store.id } } }),
    ]);

    return { data: reviews, total, page: p, limit: l, totalPages: Math.ceil(total / l) };
  }

  private buildDayBuckets(days: number): { label: string; date: Date }[] {
    const buckets: { label: string; date: Date }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      buckets.push({ label: `${d.getDate()}/${d.getMonth() + 1}`, date: new Date(d) });
    }
    return buckets;
  }

  async getDashboardStats(userId: string) {
    const store = await this.prisma.store.findUnique({ where: { ownerId: userId } });
    if (!store) throw new NotFoundException('Store not found');

    const since30 = new Date();
    since30.setDate(since30.getDate() - 29);
    since30.setHours(0, 0, 0, 0);

    const [totalProducts, totalOrders, totalRevenue, unreadMessages, ordersRaw, topProducts] = await Promise.all([
      this.prisma.product.count({ where: { storeId: store.id } }),
      this.prisma.order.count({ where: { storeId: store.id } }),
      this.prisma.order.aggregate({
        where: { storeId: store.id, status: { in: ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
        _sum: { total: true },
      }),
      this.prisma.message.count({
        where: { isRead: false, conversation: { storeId: store.id } },
      }),
      this.prisma.order.findMany({
        where: { storeId: store.id, createdAt: { gte: since30 } },
        select: { createdAt: true, total: true, status: true },
      }),
      this.prisma.orderItem.groupBy({
        by: ['productId'],
        where: { order: { storeId: store.id } },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
    ]);

    // Resolve product names for top products
    const topProductIds = topProducts.map((p) => p.productId);
    const productNames = await this.prisma.product.findMany({
      where: { id: { in: topProductIds } },
      select: { id: true, name: true, price: true },
    });
    const topProductsChart = topProducts.map((tp) => {
      const p = productNames.find((n) => n.id === tp.productId);
      return { name: p?.name ?? 'Produto', vendas: tp._sum.quantity ?? 0, preco: Number(p?.price ?? 0) };
    });

    // Build 30-day time series
    const buckets = this.buildDayBuckets(30);
    const ordersByDay = buckets.map(({ label, date }) => {
      const next = new Date(date); next.setDate(next.getDate() + 1);
      const dayOrders = ordersRaw.filter((o) => o.createdAt >= date && o.createdAt < next);
      const revenue = dayOrders
        .filter((o) => ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'].includes(o.status))
        .reduce((sum, o) => sum + Number(o.total), 0);
      return { day: label, pedidos: dayOrders.length, receita: revenue };
    });

    return {
      store,
      stats: {
        totalProducts,
        totalOrders,
        totalRevenue: totalRevenue._sum.total || 0,
        unreadMessages,
      },
      charts: { ordersByDay, topProducts: topProductsChart },
    };
  }
}
