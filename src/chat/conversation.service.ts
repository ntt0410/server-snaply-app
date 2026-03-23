import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Conversation, ConversationDocument } from "./conversation.schema";
import { Model, Types } from "mongoose";

@Injectable()
export class ConversationService {
  constructor(
    @InjectModel(Conversation.name)
    private conversationModel: Model<ConversationDocument>,
  ) {}

  async getOrCreatePrivateChat(userA: string, userB: string) {
    const userAId = new Types.ObjectId(userA);
    const userBId = new Types.ObjectId(userB);

    const membersHash = [userA, userB].sort().join('_');

    let conversation = await this.conversationModel
      .findOne({ membersHash })
      .populate('members', 'name avatarUrl');

    if (!conversation) {
      conversation = await this.conversationModel.create({
        members: [userAId, userBId],
        membersHash,
        lastRead: {},
      });

      conversation = await conversation.populate(
        'members',
        'name avatarUrl',
      );
    }

    return conversation;
  }

  async markAsRead(
    conversationId: string,
    userId: string,
    messageId: string,
  ) {
    return this.conversationModel.findByIdAndUpdate(
      conversationId,
      {
        $set: {
          [`lastRead.${userId}`]: messageId,
        },
      },
      { new: true },
    );
  }

  async getMyConversations(userId: string) {
    const conversations = await this.conversationModel
      .find({ members: new Types.ObjectId(userId) })
      .sort({ lastMessageAt: -1 })
      .populate('members', 'name avatarUrl')
      .populate({
        path: 'lastMessage',
        populate: {
          path: 'sender',
          select: 'name avatarUrl',
        },
      })
      .exec();

    return conversations.map((conv) => {
      const obj = conv.toObject();

      return {
        ...obj,
        lastReadMessageId: conv.lastRead?.get(userId) ?? null,
      };
    });
  }
}
