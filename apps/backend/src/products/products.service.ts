import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilterProductsDto } from './dto/filter-products.dto';
import slugify from 'slugify';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: FilterProductsDto) {
    const { page = 1, limit = 20, search, categoryId, minPrice, maxPrice, storeId } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      status: 'ACTIVE',
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(categoryId && { categoryId }),
      ...(storeId && { storeId }),
      ...(minPrice && { price: { gte: minPrice } }),
      ...(maxPrice && { price: { lte: maxPrice } }),
    };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        include: {
          images: { where: { isPrimary: true }, take: 1 },
          store: { select: { id: true, name: true, slug: true, logo: true } },
          category: { select: { id: true, name: true, slug: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where }),
    ]);

    return { data: products, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findFeatured(limit = 8) {
    return this.prisma.product.findMany({
      where: { status: 'ACTIVE', featured: true },
      take: limit,
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        store: { select: { id: true, name: true, slug: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { rating: 'desc' },
    });
  }

  async findBySlug(storeSlug: string, productSlug: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        slug: productSlug,
        store: { slug: storeSlug },
        status: 'ACTIVE',
      },
      include: {
        images: { orderBy: { order: 'asc' } },
        store: { select: { id: true, name: true, slug: true, logo: true, rating: true, totalReviews: true } },
        category: true,
        reviews: {
          take: 10,
          include: { customer: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async findById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { order: 'asc' } }, category: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async create(userId: string, dto: CreateProductDto) {
    const store = await this.prisma.store.findUnique({ where: { ownerId: userId } });
    if (!store) throw new ForbiddenException('You need a store to create products');

    const baseSlug = slugify(dto.name, { lower: true, strict: true });
    const existing = await this.prisma.product.findFirst({ where: { storeId: store.id, slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now()}` : baseSlug;

    const { images, ...productData } = dto;

    const product = await this.prisma.product.create({
      data: {
        name: productData.name,
        description: productData.description,
        price: productData.price,
        comparePrice: productData.comparePrice,
        stock: productData.stock,
        sku: productData.sku,
        status: (productData.status as any) || 'DRAFT',
        featured: productData.featured ?? false,
        slug,
        store: { connect: { id: store.id } },
        category: { connect: { id: productData.categoryId } },
      },
    });

    if (images?.length) {
      await this.prisma.productImage.createMany({
        data: images.map((url, index) => ({
          url,
          productId: product.id,
          isPrimary: index === 0,
          order: index,
        })),
      });
    }

    return this.findById(product.id);
  }

  async update(userId: string, productId: string, dto: any) {
    const store = await this.prisma.store.findUnique({ where: { ownerId: userId } });
    const product = await this.prisma.product.findUnique({ where: { id: productId } });

    if (!product) throw new NotFoundException('Product not found');
    if (!store || product.storeId !== store.id) throw new ForbiddenException('Access denied');

    const { images, ...updateData } = dto;

    await this.prisma.product.update({
      where: { id: productId },
      data: {
        ...(updateData.name && { name: updateData.name }),
        ...(updateData.description !== undefined && { description: updateData.description }),
        ...(updateData.price !== undefined && { price: updateData.price }),
        ...(updateData.comparePrice !== undefined && { comparePrice: updateData.comparePrice }),
        ...(updateData.stock !== undefined && { stock: updateData.stock }),
        ...(updateData.sku !== undefined && { sku: updateData.sku }),
        ...(updateData.status && { status: updateData.status as any }),
        ...(updateData.featured !== undefined && { featured: updateData.featured }),
        ...(updateData.categoryId && { category: { connect: { id: updateData.categoryId } } }),
      },
    });

    if (images !== undefined) {
      await this.prisma.productImage.deleteMany({ where: { productId } });
      if (images.length) {
        await this.prisma.productImage.createMany({
          data: images.map((url, index) => ({
            url,
            productId,
            isPrimary: index === 0,
            order: index,
          })),
        });
      }
    }

    return this.findById(productId);
  }

  async delete(userId: string, productId: string) {
    const store = await this.prisma.store.findUnique({ where: { ownerId: userId } });
    const product = await this.prisma.product.findUnique({ where: { id: productId } });

    if (!product) throw new NotFoundException('Product not found');
    if (!store || product.storeId !== store.id) throw new ForbiddenException('Access denied');

    await this.prisma.product.update({
      where: { id: productId },
      data: { status: 'INACTIVE' },
    });

    return { message: 'Product deactivated' };
  }

  async getStoreProducts(storeId: string, query: FilterProductsDto) {
    const { page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where: { storeId },
        skip,
        take: limit,
        include: { images: { where: { isPrimary: true }, take: 1 }, category: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where: { storeId } }),
    ]);

    return { data: products, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
