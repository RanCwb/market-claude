import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilterProductsDto } from './dto/filter-products.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Products')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List products with filters' })
  findAll(@Query() query: FilterProductsDto) {
    return this.productsService.findAll(query);
  }

  @Public()
  @Get('featured')
  @ApiOperation({ summary: 'Get featured products' })
  findFeatured() {
    return this.productsService.findFeatured();
  }

  @Public()
  @Get(':storeSlug/:productSlug')
  @ApiOperation({ summary: 'Get product by store and product slug' })
  findBySlug(@Param('storeSlug') storeSlug: string, @Param('productSlug') productSlug: string) {
    return this.productsService.findBySlug(storeSlug, productSlug);
  }

  @ApiBearerAuth()
  @Roles('STORE_OWNER', 'STORE_STAFF')
  @Post()
  @ApiOperation({ summary: 'Create a new product' })
  create(@CurrentUser('id') userId: string, @Body() dto: CreateProductDto) {
    return this.productsService.create(userId, dto);
  }

  @ApiBearerAuth()
  @Roles('STORE_OWNER', 'STORE_STAFF')
  @Patch(':id')
  @ApiOperation({ summary: 'Update a product' })
  update(@CurrentUser('id') userId: string, @Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(userId, id, dto);
  }

  @ApiBearerAuth()
  @Roles('STORE_OWNER')
  @Delete(':id')
  @ApiOperation({ summary: 'Deactivate a product' })
  delete(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.productsService.delete(userId, id);
  }
}
