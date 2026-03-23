import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Moment, MomentSchema } from './moment.schema';
import { MomentService } from './moment.service';
import { MomentController } from './moment.controller';
import { CloudinaryService } from './cloudinary.service';
import { AuthModule } from 'src/auth/auth.module';
import { Friendship, FriendshipSchema } from 'src/friendship/friendship.schema';
import { FriendshipModule } from 'src/friendship/friendship.module';

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([
      { name: Moment.name, schema: MomentSchema },
    ]),
    FriendshipModule,
  ],
  providers: [MomentService, CloudinaryService],
  controllers: [MomentController],
  exports: [MomentService],
})
export class MomentModule {}
