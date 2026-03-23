import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Moment, MomentDocument } from './moment.schema';
import { CloudinaryService } from './cloudinary.service';
import { Friendship } from 'src/friendship/friendship.schema';

@Injectable()
export class MomentService {
  constructor(
    @InjectModel(Moment.name)
    private momentModel: Model<MomentDocument>,
    @InjectModel(Friendship.name)
    private friendModel: Model<any>,
    private cloudinary: CloudinaryService,
  ) {}

  async createMoment(
    userId: string,
    imageUrl: string,
    publicId: string,
    caption?: string,
    visibleTo?: string[],
  ) {
    return this.momentModel.create({
      userId: new Types.ObjectId(userId),
      imageUrl,
      publicId,
      caption,
      visibleTo: visibleTo
        ? visibleTo.map(id => new Types.ObjectId(id))
        : null,
    });
  }

  private async getFriendIds(userId: string) {
    const uid = new Types.ObjectId(userId);

    const friends = await this.friendModel.find({
      status: 'accepted',
      $or: [
        { from: uid },
        { to: uid }
      ]
    });

    return friends.map(f =>
      f.from.equals(uid) ? f.to : f.from
    );
  }


  async getFeedMoments(userId: string) {
    const uid = new Types.ObjectId(userId);

    const friendIds = await this.getFriendIds(userId);

    return this.momentModel
      .find({
        isActive: true,
        $or: [
          { userId: uid },
          {
            userId: { $in: friendIds },
            visibleTo: null
          },
          {
            visibleTo: uid
          }
        ]
      })
      .populate('userId', 'name avatarUrl')
      .populate('reactions.userId', 'name avatarUrl')
      .sort({ createdAt: -1 })
      .lean();
  }

  async addView(momentId: string, userId: string) {
    const uid = new Types.ObjectId(userId);

    await this.momentModel.updateOne(
      { _id: momentId, viewedBy: { $ne: uid } },
      {
        $addToSet: { viewedBy: uid },
        $inc: { views: 1 },
      },
    );
  }


  async toggleReaction(
    momentId: string,
    userId: string,
    emoji: string,
  ) {
    const uid = new Types.ObjectId(userId);

    const moment = await this.momentModel.findById(momentId);
    if (!moment) throw new NotFoundException();

    const existingReaction = moment.reactions.find(r =>
      r.userId.equals(uid),
    );

    if (existingReaction) {
      existingReaction.emoji = emoji;
      existingReaction.createdAt = new Date();
    } else {
      moment.reactions.push({
        userId: uid,
        emoji,
        createdAt: new Date(),
      });
    }

    moment.reactions.sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );

    await moment.save();

    await moment.populate('reactions.userId', 'name avatarUrl');

    return moment.reactions;
  }

  async getReactions(momentId: string, userId: string) {
    const uid = new Types.ObjectId(userId);

    const moment = await this.momentModel
      .findById(momentId)
      .populate('reactions.userId', 'name avatarUrl')
      .lean();

    if (!moment) throw new NotFoundException();

    const friendIds = await this.getFriendIds(userId);

    const isFriend = friendIds.some(id =>
      id.toString() === moment.userId.toString()
    );

    const canView =
      moment.userId.toString() === uid.toString() ||
      (moment.visibleTo === null && isFriend) ||
      moment.visibleTo?.some(
        id => id.toString() === uid.toString()
      );

    if (!canView) throw new ForbiddenException();

    return moment.reactions;
  }

  async getMomentViews(momentId: string) {
    const moment = await this.momentModel
      .findById(momentId)
      .populate('viewedBy', 'name avatarUrl')
      .lean();

    if (!moment) throw new NotFoundException();

    return moment.viewedBy;
  }


  async deleteMoment(momentId: string, userId: string) {
    const moment = await this.momentModel.findById(momentId);
    if (!moment) throw new NotFoundException();

    if (!moment.userId.equals(new Types.ObjectId(userId))) {
      throw new ForbiddenException();
    }

    await this.cloudinary.deleteImage(moment.publicId);
    await moment.deleteOne();
  }


  async getMomentsByUser(userId: string) {
    return this.momentModel
      .find({ userId })
      .sort({ createdAt: -1 })
      .lean();
  }


  async getMomentById(momentId: string) {
    return this.momentModel.findById(momentId).lean();
  }
}
