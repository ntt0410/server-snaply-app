import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthGuard } from "@nestjs/passport";
import { MessageService } from "./message.service";

@UseGuards(AuthGuard('jwt'))
@Controller('messages')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @Post()
  async send(
    @Req() req,
    @Body()
    body: {
      conversationId: string;
      content: string;
      type?: 'text' | 'moment_reply';
      refMomentId?: string;
    },
  ) {

    return this.messageService.sendMessage(
      body.conversationId,
      req.user.id,
      body.content,
      body.type,
      body.refMomentId,
    );
  }

  @Get(':conversationId')
  async getMessages(@Param('conversationId') id: string) {
    return this.messageService.getMessages(id);
  }
}
