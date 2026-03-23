import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  //Xac thuc
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  //Ho so
  @Prop({ type: String, default: null, trim: true })
  name: string | null;

  @Prop({
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
  })
  userId?: string;

  @Prop({ type: String, default: null })
  avatarUrl: string | null;

  @Prop({ type: String, default: null })
  avatarPublicId: string | null;

  //Trang thai
  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isBlocked: boolean;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now })
  updatedAt: Date;

}

export const UserSchema = SchemaFactory.createForClass(User);
