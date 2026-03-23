import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Req,
  Param,
} from '@nestjs/common';
import { AuthGuard } from "@nestjs/passport";
import { ConversationService } from "./conversation.service";

@UseGuards(AuthGuard('jwt'))
@Controller('conversations')
export class ConversationController {
  constructor(
    private readonly conversationService: ConversationService,
  ) {}

  @Post('private')
  async getOrCreate(
    @Req() req,
    @Body('otherUserId') otherUserId: string,
  ) {
    return this.conversationService.getOrCreatePrivateChat(
      req.user.id,
      otherUserId,
    );
  }

  @Post(':id/read')
  async markAsRead(
    @Req() req,
    @Param('id') conversationId: string,
    @Body('messageId') messageId: string,
  ) {
    return this.conversationService.markAsRead(
      conversationId,
      req.user.id,
      messageId,
    );
  }

  @Get()
  async getMyChats(@Req() req) {
    return this.conversationService.getMyConversations(req.user.id);
  }
}
