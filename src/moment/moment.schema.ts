import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ _id: true })
export class Reaction {

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
  })
  userId: Types.ObjectId;

  @Prop({ required: true })
  emoji: string;

  @Prop({ default: Date.now })
  createdAt: Date;
}

export const ReactionSchema = SchemaFactory.createForClass(Reaction);


export type MomentDocument = Moment & Document;

@Schema({ timestamps: true })
export class Moment {

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  imageUrl: string;

  @Prop({ required: true })
  publicId: string;

  @Prop({ type: String, default: null })
  caption?: string | null;

  @Prop({ type: [Types.ObjectId], ref: 'User', default: null })
  visibleTo: Types.ObjectId[] | null;

  @Prop({ type: [Types.ObjectId], ref: 'User', default: [] })
  viewedBy: Types.ObjectId[];

  @Prop({ default: 0 })
  views: number;

  @Prop({ type: [ReactionSchema], default: [] })
  reactions: Reaction[];

  @Prop({ default: true })
  isActive: boolean;
}

export const MomentSchema = SchemaFactory.createForClass(Moment);


MomentSchema.index({ userId: 1, createdAt: -1 });
MomentSchema.index({ createdAt: -1 });
