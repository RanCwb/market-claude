import { Controller, Get, Patch, Delete, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
@ApiBearerAuth()
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get platform analytics' })
  getStats() {
    return this.adminService.getPlatformStats();
  }

  @Get('users')
  @ApiOperation({ summary: 'Get all users' })
  getUsers(@Query('page') page: number, @Query('search') search: string) {
    return this.adminService.getAllUsers(page, 20, search);
  }

  @Patch('users/:id/status')
  @ApiOperation({ summary: 'Toggle user active status' })
  updateUserStatus(@Param('id') id: string, @Body() body: { isActive: boolean }) {
    return this.adminService.updateUserStatus(id, body.isActive);
  }

  @Get('stores')
  @ApiOperation({ summary: 'Get all stores' })
  getStores(@Query('page') page: number, @Query('status') status: string) {
    return this.adminService.getAllStores(page, 20, status);
  }

  @Patch('stores/:id/status')
  @ApiOperation({ summary: 'Update store status' })
  updateStoreStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.adminService.updateStoreStatus(id, body.status);
  }

  @Get('orders')
  @ApiOperation({ summary: 'Get all orders' })
  getOrders(@Query('page') page: number, @Query('status') status: string) {
    return this.adminService.getAllOrders(page, 20, status);
  }

  @Get('posts')
  @ApiOperation({ summary: 'Get all posts for moderation' })
  getPosts(@Query('page') page: number, @Query('status') status: string) {
    return this.adminService.getAllPosts(page, 20, status);
  }

  @Patch('posts/:id/moderate')
  @ApiOperation({ summary: 'Moderate a post' })
  moderatePost(@Param('id') id: string, @Body() body: { status: string }) {
    return this.adminService.moderatePost(id, body.status);
  }

  @Get('reviews')
  @ApiOperation({ summary: 'Get all reviews' })
  getReviews(@Query('page') page: number, @Query('search') search: string) {
    return this.adminService.getAllReviews(page, 20, search);
  }

  @Delete('reviews/:id')
  @ApiOperation({ summary: 'Delete a review' })
  deleteReview(@Param('id') id: string) {
    return this.adminService.deleteReview(id);
  }
}
