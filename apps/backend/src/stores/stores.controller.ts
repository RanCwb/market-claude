import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';

@ApiTags('Stores')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('stores')
export class StoresController {
  constructor(private storesService: StoresService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List all active stores' })
  findAll(@Query() query: PaginationDto) {
    return this.storesService.findAll(query.page, query.limit, query.search);
  }

  @Public()
  @Get(':slug/reviews')
  @ApiOperation({ summary: 'Get store reviews' })
  getStoreReviews(@Param('slug') slug: string, @Query('page') page: number, @Query('limit') limit: number) {
    return this.storesService.getStoreReviews(slug, page, limit);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Get store by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.storesService.findBySlug(slug);
  }

  @ApiBearerAuth()
  @Roles('STORE_OWNER', 'SUPER_ADMIN')
  @Get('dashboard/my')
  @ApiOperation({ summary: 'Get my store dashboard' })
  getMyStore(@CurrentUser('id') userId: string) {
    return this.storesService.findMyStore(userId);
  }

  @ApiBearerAuth()
  @Roles('STORE_OWNER', 'SUPER_ADMIN')
  @Get('dashboard/stats')
  @ApiOperation({ summary: 'Get store dashboard stats' })
  getStats(@CurrentUser('id') userId: string) {
    return this.storesService.getDashboardStats(userId);
  }

  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Create a new store' })
  create(@CurrentUser('id') userId: string, @Body() dto: CreateStoreDto) {
    return this.storesService.create(userId, dto);
  }

  @ApiBearerAuth()
  @Roles('STORE_OWNER')
  @Patch()
  @ApiOperation({ summary: 'Update my store' })
  update(@CurrentUser('id') userId: string, @Body() body: any) {
    return this.storesService.update(userId, body);
  }

  @ApiBearerAuth()
  @Roles('STORE_OWNER')
  @Post('team')
  @ApiOperation({ summary: 'Add team member to store' })
  addMember(
    @CurrentUser('id') userId: string,
    @Body() body: { email: string; role: 'STORE_STAFF' },
  ) {
    return this.storesService.addTeamMember(userId, body.email, body.role);
  }

  @ApiBearerAuth()
  @Roles('STORE_OWNER')
  @Delete('team/:memberId')
  @ApiOperation({ summary: 'Remove team member from store' })
  removeMember(@CurrentUser('id') userId: string, @Param('memberId') memberId: string) {
    return this.storesService.removeTeamMember(userId, memberId);
  }
}
