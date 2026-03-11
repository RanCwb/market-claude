import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import slugify from 'slugify';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.category.findMany({
      where: { parentId: null, isActive: true },
      include: {
        children: { where: { isActive: true }, orderBy: { order: 'asc' } },
        _count: { select: { products: true } },
      },
      orderBy: { order: 'asc' },
    });
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: {
        children: true,
        _count: { select: { products: true } },
      },
    });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async create(data: { name: string; icon?: string; parentId?: string }) {
    const slug = slugify(data.name, { lower: true, strict: true });
    return this.prisma.category.create({ data: { ...data, slug } });
  }

  async update(id: string, data: { name?: string; icon?: string; isActive?: boolean }) {
    return this.prisma.category.update({ where: { id }, data });
  }
}
