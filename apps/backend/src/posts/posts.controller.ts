import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PostsService } from './posts.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Posts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('posts')
export class PostsController {
  constructor(private postsService: PostsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all published posts' })
  findAll(
    @Query('page') page: number,
    @Query('limit') limit: number,
    @Query('search') search: string,
    @Query('storeId') storeId: string,
  ) {
    return this.postsService.findAll(page, limit || 20, search, storeId);
  }

  @Public()
  @Get('store/:storeSlug')
  @ApiOperation({ summary: 'Get posts by store' })
  findByStore(@Param('storeSlug') storeSlug: string, @Query('page') page: number) {
    return this.postsService.findByStore(storeSlug, page);
  }

  @Public()
  @Get(':storeSlug/:postSlug')
  @ApiOperation({ summary: 'Get a single post' })
  findOne(@Param('storeSlug') storeSlug: string, @Param('postSlug') postSlug: string) {
    return this.postsService.findOne(storeSlug, postSlug);
  }

  @ApiBearerAuth()
  @Roles('STORE_OWNER', 'STORE_STAFF')
  @Post()
  @ApiOperation({ summary: 'Create a new post' })
  create(@CurrentUser('id') userId: string, @Body() body: any) {
    return this.postsService.create(userId, body);
  }

  @ApiBearerAuth()
  @Roles('STORE_OWNER', 'STORE_STAFF')
  @Patch(':id')
  @ApiOperation({ summary: 'Update a post' })
  update(@CurrentUser('id') userId: string, @Param('id') id: string, @Body() body: any) {
    return this.postsService.update(userId, id, body);
  }

  @ApiBearerAuth()
  @Roles('STORE_OWNER', 'STORE_STAFF')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a post' })
  delete(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.postsService.delete(userId, id);
  }
}
