import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Message, MessageDocument } from "./message.schema";
import { Model } from "mongoose";
import { Conversation, ConversationDocument } from "src/chat/conversation.schema";

@Injectable()
export class MessageService {
  constructor(
    @InjectModel(Message.name)
    private messageModel: Model<MessageDocument>,
    @InjectModel(Conversation.name)
    private conversationModel: Model<ConversationDocument>,
  ) {}

  async sendMessage(
    conversationId: string,
    sender: string,
    content: string,
    type: 'text' | 'moment_reply' = 'text',
    refMomentId?: string,
  ) {
    const message = await this.messageModel.create({
      conversationId,
      sender,
      content,
      type,
      refMomentId,
    });

    await this.conversationModel.findByIdAndUpdate(conversationId, {
      lastMessage: message._id,
      lastMessageAt: message.createdAt,
    });

    return message;
  }

  async getMessages(conversationId: string) {
    return this.messageModel
      .find({ conversationId })
      .sort({ createdAt: 1 })
      .populate('sender', 'name avatarUrl')
      .populate({
        path: 'refMomentId',
        select: 'imageUrl caption userId createdAt',
        populate: {
          path: 'userId',
          select: 'name avatarUrl',
        },
        options: { strictPopulate: false },
      })
  }

  async getConversationMembers(conversationId: string): Promise<string[]> {
    const conversation = await this.conversationModel
      .findById(conversationId)
      .select('members')
      .lean();

    if (!conversation) return [];

    return conversation.members.map((id: any) => id.toString());
  }
}
