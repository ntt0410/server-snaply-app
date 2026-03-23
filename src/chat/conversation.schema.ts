import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ConversationDocument = Conversation & Document;

@Schema({ timestamps: true })
export class Conversation {
  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], required: true })
  members: Types.ObjectId[];

  @Prop({ type: String, required: true, unique: true })
  membersHash: string;

  @Prop({ type: Types.ObjectId, ref: 'Message' })
  lastMessage?: Types.ObjectId;

  @Prop()
  lastMessageAt?: Date;

  @Prop({
    type: Map,
    of: Types.ObjectId,
    default: {},
  })
  lastRead: Map<string, Types.ObjectId>;
}

export const ConversationSchema =
  SchemaFactory.createForClass(Conversation);


