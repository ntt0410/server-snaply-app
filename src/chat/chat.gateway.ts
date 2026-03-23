import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MessageService } from './message.service';

@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userSockets = new Map<string, string>();

  constructor(
    private jwtService: JwtService,
    private messageService: MessageService,
  ) {}

  handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;
      if (!token) {
        client.disconnect();
        return;
      }

      const decoded = this.jwtService.verify(token);
      const userId = decoded.sub;

      client.join(`user_${userId}`);

      this.userSockets.set(userId, client.id);
      client.data.userId = userId;

      console.log(`User ${userId} connected: ${client.id}`);
    } catch (error) {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId) {
      this.userSockets.delete(userId);
      console.log(`User ${userId} disconnected`);
    }
  }

  @SubscribeMessage('join_conversation')
  handleJoinConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const conversationRoom = `conversation_${data.conversationId}`;
    client.join(conversationRoom);
    console.log(`${client.data.userId} joined ${conversationRoom}`);
  }

  @SubscribeMessage('leave_conversation')
  handleLeaveConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const conversationRoom = `conversation_${data.conversationId}`;
    client.leave(conversationRoom);
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      conversationId: string;
      content: string;
      type?: 'text' | 'moment_reply';
      refMomentId?: string;
    },
  ) {
    try {
      const userId = client.data.userId;

      const message = await this.messageService.sendMessage(
        data.conversationId,
        userId,
        data.content,
        data.type,
        data.refMomentId,
      );

      await message.populate('sender', 'name avatarUrl');

      await this.emitNewMessage(data.conversationId, message);

    } catch (error) {
      client.emit('message_error', {
        message: 'Gửi tin nhắn thất bại',
      });
    }
  }

  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string; isTyping: boolean },
  ) {
    const conversationRoom = `conversation_${data.conversationId}`;
    this.server.to(conversationRoom).emit('user_typing', {
      conversationId: data.conversationId,
      userId: client.data.userId,
      isTyping: data.isTyping,
    });
  }

  async emitNewMessage(conversationId: string, message: any) {
    const members = await this.messageService.getConversationMembers(conversationId);

    members.forEach((memberId: string) => {
      this.server.to(`user_${memberId}`).emit('new_message', message);
    });
  }
}