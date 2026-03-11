import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Chat')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('chat')
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Get('conversations')
  @ApiOperation({ summary: 'Get my conversations' })
  getConversations(@CurrentUser('id') userId: string, @CurrentUser('role') role: string) {
    return this.chatService.getMyConversations(userId, role);
  }

  @Post('conversations')
  @ApiOperation({ summary: 'Start or get conversation with store' })
  getOrCreate(@CurrentUser('id') userId: string, @Body() body: { storeId: string }) {
    return this.chatService.getOrCreateConversation(userId, body.storeId);
  }

  @Get('conversations/:id')
  @ApiOperation({ summary: 'Get a single conversation with details' })
  getConversation(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.chatService.getConversationById(id, userId);
  }

  @Get('conversations/:id/messages')
  @ApiOperation({ summary: 'Get messages in a conversation' })
  getMessages(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Query('page') page: number,
  ) {
    return this.chatService.getMessages(id, userId, page);
  }
}
