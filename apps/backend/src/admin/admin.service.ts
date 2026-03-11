import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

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

  async getPlatformStats() {
    const since30 = new Date();
    since30.setDate(since30.getDate() - 29);
    since30.setHours(0, 0, 0, 0);

    const [
      totalUsers, totalStores, totalProducts, totalOrders,
      activeStores, pendingStores, totalRevenue,
      recentOrders, recentUsers,
      ordersRaw, usersRaw, suspendedStores,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.store.count(),
      this.prisma.product.count({ where: { status: 'ACTIVE' } }),
      this.prisma.order.count(),
      this.prisma.store.count({ where: { status: 'ACTIVE' } }),
      this.prisma.store.count({ where: { status: 'PENDING' } }),
      this.prisma.order.aggregate({
        where: { status: { in: ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
        _sum: { total: true },
      }),
      this.prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { id: true, name: true, email: true } },
          store: { select: { id: true, name: true } },
        },
      }),
      this.prisma.user.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, email: true, role: true, createdAt: true },
      }),
      this.prisma.order.findMany({
        where: { createdAt: { gte: since30 } },
        select: { createdAt: true, total: true, status: true },
      }),
      this.prisma.user.findMany({
        where: { createdAt: { gte: since30 } },
        select: { createdAt: true },
      }),
      this.prisma.store.count({ where: { status: 'SUSPENDED' } }),
    ]);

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

    const usersByDay = buckets.map(({ label, date }) => {
      const next = new Date(date); next.setDate(next.getDate() + 1);
      return { day: label, usuarios: usersRaw.filter((u) => u.createdAt >= date && u.createdAt < next).length };
    });

    return {
      stats: {
        totalUsers,
        totalStores,
        totalProducts,
        totalOrders,
        activeStores,
        pendingStores,
        totalRevenue: totalRevenue._sum.total || 0,
      },
      charts: {
        ordersByDay,
        usersByDay,
        storesByStatus: [
          { name: 'Ativas', value: activeStores, color: '#16a34a' },
          { name: 'Pendentes', value: pendingStores, color: '#ea580c' },
          { name: 'Suspensas', value: suspendedStores, color: '#dc2626' },
        ],
      },
      recentOrders,
      recentUsers,
    };
  }

  async getAllUsers(page = 1, limit = 20, search?: string) {
    const skip = (page - 1) * limit;
    const where: any = search
      ? { OR: [{ name: { contains: search, mode: 'insensitive' } }, { email: { contains: search, mode: 'insensitive' } }] }
      : {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: { id: true, name: true, email: true, role: true, isActive: true, avatar: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { data: users, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getAllStores(page = 1, limit = 20, status?: string) {
    const skip = (page - 1) * limit;
    const where: any = status ? { status } : {};

    const [stores, total] = await Promise.all([
      this.prisma.store.findMany({
        where,
        skip,
        take: limit,
        include: {
          owner: { select: { id: true, name: true, email: true } },
          _count: { select: { products: true, orders: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.store.count({ where }),
    ]);

    return { data: stores, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateStoreStatus(storeId: string, status: string) {
    const store = await this.prisma.store.findUnique({ where: { id: storeId } });
    if (!store) throw new NotFoundException('Store not found');

    return this.prisma.store.update({
      where: { id: storeId },
      data: { status: status as any },
    });
  }

  async updateUserStatus(userId: string, isActive: boolean) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
      select: { id: true, name: true, isActive: true },
    });
  }

  async getAllOrders(page = 1, limit = 20, status?: string) {
    const skip = (page - 1) * limit;
    const where: any = status ? { status } : {};

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        include: {
          customer: { select: { id: true, name: true, email: true } },
          store: { select: { id: true, name: true } },
          items: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where }),
    ]);

    return { data: orders, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async moderatePost(postId: string, status: string) {
    return this.prisma.post.update({
      where: { id: postId },
      data: { status: status as any },
    });
  }

  async getAllReviews(page = 1, limit = 20, search?: string) {
    const p = Number(page) || 1;
    const l = Number(limit) || 20;
    const skip = (p - 1) * l;
    const where: any = search
      ? {
          OR: [
            { product: { name: { contains: search, mode: 'insensitive' } } },
            { customer: { name: { contains: search, mode: 'insensitive' } } },
          ],
        }
      : {};

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where,
        skip,
        take: l,
        include: {
          customer: { select: { id: true, name: true, email: true } },
          product: {
            select: {
              id: true, name: true, slug: true,
              store: { select: { id: true, name: true, slug: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.review.count({ where }),
    ]);

    return { data: reviews, total, page: p, limit: l, totalPages: Math.ceil(total / l) };
  }

  async deleteReview(reviewId: string) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new NotFoundException('Review not found');

    await this.prisma.review.delete({ where: { id: reviewId } });

    const stats = await this.prisma.review.aggregate({
      where: { productId: review.productId },
      _avg: { rating: true },
      _count: true,
    });

    await this.prisma.product.update({
      where: { id: review.productId },
      data: { rating: stats._avg.rating ?? 0, totalReviews: stats._count },
    });

    return { message: 'Review deleted' };
  }

  async getAllPosts(page = 1, limit = 20, status?: string) {
    const skip = (page - 1) * limit;
    const where: any = status ? { status } : {};

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        skip,
        take: limit,
        include: { store: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.post.count({ where }),
    ]);

    return { data: posts, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
