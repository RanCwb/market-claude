import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post('checkout')
  @ApiOperation({ summary: 'Create order from cart' })
  checkout(@CurrentUser('id') userId: string, @Body() dto: CreateOrderDto) {
    return this.ordersService.createFromCart(userId, dto);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my orders as customer' })
  getMyOrders(@CurrentUser('id') userId: string, @Query('page') page: number) {
    return this.ordersService.findMyOrders(userId, page);
  }

  @Roles('STORE_OWNER', 'STORE_STAFF')
  @Get('store')
  @ApiOperation({ summary: 'Get store orders' })
  getStoreOrders(
    @CurrentUser('id') userId: string,
    @Query('status') status: string,
    @Query('page') page: number,
  ) {
    return this.ordersService.findStoreOrders(userId, status, page);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  getById(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.ordersService.findById(id, userId);
  }

  @Roles('STORE_OWNER', 'STORE_STAFF')
  @Patch(':id/status')
  @ApiOperation({ summary: 'Update order status' })
  updateStatus(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() body: { status: string },
  ) {
    return this.ordersService.updateStatus(userId, id, body.status);
  }
}
