import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import slugify from 'slugify';

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  async findAll(page = 1, limit = 20, search?: string) {
    const skip = (page - 1) * limit;
    const where: any = {
      status: 'PUBLISHED',
      ...(search && { title: { contains: search, mode: 'insensitive' } }),
    };

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        skip,
        take: limit,
        include: { store: { select: { id: true, name: true, slug: true, logo: true } } },
        orderBy: { publishedAt: 'desc' },
      }),
      this.prisma.post.count({ where }),
    ]);

    return { data: posts, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findByStore(storeSlug: string, page = 1, limit = 10) {
    const store = await this.prisma.store.findUnique({ where: { slug: storeSlug } });
    if (!store) throw new NotFoundException('Store not found');

    const skip = (page - 1) * limit;
    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where: { storeId: store.id, status: 'PUBLISHED' },
        skip,
        take: limit,
        orderBy: { publishedAt: 'desc' },
      }),
      this.prisma.post.count({ where: { storeId: store.id, status: 'PUBLISHED' } }),
    ]);

    return { data: posts, total, page, limit };
  }

  async findOne(storeSlug: string, postSlug: string) {
    const post = await this.prisma.post.findFirst({
      where: { slug: postSlug, store: { slug: storeSlug }, status: 'PUBLISHED' },
      include: { store: { select: { id: true, name: true, slug: true, logo: true } } },
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async create(userId: string, dto: { title: string; content: string; image?: string; status?: string }) {
    const store = await this.prisma.store.findFirst({
      where: { OR: [{ ownerId: userId }, { storeUsers: { some: { userId } } }] },
    });
    if (!store) throw new ForbiddenException('Store not found');

    const baseSlug = slugify(dto.title, { lower: true, strict: true });
    const existing = await this.prisma.post.findFirst({ where: { storeId: store.id, slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now()}` : baseSlug;

    return this.prisma.post.create({
      data: {
        ...dto,
        slug,
        storeId: store.id,
        status: dto.status as any || 'DRAFT',
        publishedAt: dto.status === 'PUBLISHED' ? new Date() : null,
      },
    });
  }

  async update(userId: string, postId: string, dto: any) {
    const store = await this.prisma.store.findFirst({
      where: { OR: [{ ownerId: userId }, { storeUsers: { some: { userId } } }] },
    });
    const post = await this.prisma.post.findUnique({ where: { id: postId } });

    if (!post || !store || post.storeId !== store.id) throw new ForbiddenException('Access denied');

    return this.prisma.post.update({
      where: { id: postId },
      data: {
        ...dto,
        publishedAt: dto.status === 'PUBLISHED' && !post.publishedAt ? new Date() : post.publishedAt,
      },
    });
  }

  async delete(userId: string, postId: string) {
    const store = await this.prisma.store.findFirst({
      where: { OR: [{ ownerId: userId }, { storeUsers: { some: { userId } } }] },
    });
    const post = await this.prisma.post.findUnique({ where: { id: postId } });

    if (!post || !store || post.storeId !== store.id) throw new ForbiddenException('Access denied');

    await this.prisma.post.delete({ where: { id: postId } });
    return { message: 'Post deleted' };
  }
}
