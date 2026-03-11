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
          include: { images: { where: { isPrimary: true }, take: 1 } },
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

  async getDashboardStats(userId: string) {
    const store = await this.prisma.store.findUnique({ where: { ownerId: userId } });
    if (!store) throw new NotFoundException('Store not found');

    const [totalProducts, totalOrders, totalRevenue, unreadMessages] = await Promise.all([
      this.prisma.product.count({ where: { storeId: store.id } }),
      this.prisma.order.count({ where: { storeId: store.id } }),
      this.prisma.order.aggregate({
        where: { storeId: store.id, status: { in: ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
        _sum: { total: true },
      }),
      this.prisma.message.count({
        where: {
          isRead: false,
          conversation: { storeId: store.id },
        },
      }),
    ]);

    return {
      store,
      stats: {
        totalProducts,
        totalOrders,
        totalRevenue: totalRevenue._sum.total || 0,
        unreadMessages,
      },
    };
  }
}
