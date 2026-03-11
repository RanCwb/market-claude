import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async createFromCart(customerId: string, dto: CreateOrderDto) {
    const cart = await this.prisma.cart.findUnique({
      where: { customerId },
      include: {
        items: {
          include: {
            product: { include: { images: { where: { isPrimary: true }, take: 1 } } },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) throw new BadRequestException('Cart is empty');

    // Group items by store
    const byStore = cart.items.reduce((acc, item) => {
      const storeId = item.product.storeId;
      if (!acc[storeId]) acc[storeId] = [];
      acc[storeId].push(item);
      return acc;
    }, {} as Record<string, typeof cart.items>);

    const orders = [];

    for (const [storeId, items] of Object.entries(byStore)) {
      const total = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

      const order = await this.prisma.order.create({
        data: {
          customerId,
          storeId,
          total,
          shippingStreet: dto.street,
          shippingNumber: dto.number,
          shippingComplement: dto.complement,
          shippingNeighborhood: dto.neighborhood,
          shippingCity: dto.city,
          shippingState: dto.state,
          shippingZipCode: dto.zipCode,
          notes: dto.notes,
          items: {
            create: items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price,
              productName: item.product.name,
              productImage: item.product.images[0]?.url,
            })),
          },
        },
        include: { items: true },
      });

      orders.push(order);
    }

    // Clear cart
    await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

    return orders;
  }

  async findMyOrders(customerId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { customerId },
        skip,
        take: limit,
        include: {
          items: true,
          store: { select: { id: true, name: true, slug: true, logo: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where: { customerId } }),
    ]);

    return { data: orders, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findStoreOrders(userId: string, status?: string, page = 1, limit = 20) {
    const store = await this.prisma.store.findUnique({ where: { ownerId: userId } });
    if (!store) throw new ForbiddenException('No store found');

    const skip = (page - 1) * limit;
    const where: any = { storeId: store.id, ...(status && { status }) };

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        include: {
          items: true,
          customer: { select: { id: true, name: true, email: true, phone: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where }),
    ]);

    return { data: orders, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findById(id: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: { include: { product: { include: { images: { where: { isPrimary: true }, take: 1 } } } } },
        store: { select: { id: true, name: true, slug: true, logo: true } },
        customer: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    if (!order) throw new NotFoundException('Order not found');
    if (order.customerId !== userId) {
      const store = await this.prisma.store.findFirst({ where: { id: order.storeId, ownerId: userId } });
      if (!store) throw new ForbiddenException('Access denied');
    }

    return order;
  }

  async updateStatus(userId: string, orderId: string, status: string) {
    const store = await this.prisma.store.findUnique({ where: { ownerId: userId } });
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });

    if (!order) throw new NotFoundException('Order not found');
    if (!store || order.storeId !== store.id) throw new ForbiddenException('Access denied');

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: status as any },
    });
  }
}
