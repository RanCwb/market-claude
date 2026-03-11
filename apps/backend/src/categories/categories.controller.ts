import { Controller, Get, Post, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CategoriesService } from './categories.service';
import { Public } from '../common/decorators/public.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Categories')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private categoriesService: CategoriesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all categories with subcategories' })
  findAll() {
    return this.categoriesService.findAll();
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Get category by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.categoriesService.findBySlug(slug);
  }

  @ApiBearerAuth()
  @Roles('SUPER_ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create category (admin only)' })
  create(@Body() body: { name: string; icon?: string; parentId?: string }) {
    return this.categoriesService.create(body);
  }

  @ApiBearerAuth()
  @Roles('SUPER_ADMIN')
  @Patch(':id')
  @ApiOperation({ summary: 'Update category (admin only)' })
  update(@Param('id') id: string, @Body() body: { name?: string; icon?: string; isActive?: boolean }) {
    return this.categoriesService.update(id, body);
  }
}
