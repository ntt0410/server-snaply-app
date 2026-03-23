import {
  Injectable,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Friendship, FriendshipDocument } from './friendship.schema';
import { User, UserDocument } from '../user/user.schema';

@Injectable()
export class FriendshipService {
  constructor(
    @InjectModel(Friendship.name)
    private readonly friendshipModel: Model<FriendshipDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  // helper
  async getUsers(a: string, b: string) {
    const [userA, userB] = await Promise.all([
      this.userModel.findOne({ userId: a }),
      this.userModel.findOne({ userId: b }),
    ]);

    if (!userA || !userB)
      throw new BadRequestException('User not found');

    return { userA, userB };
  }

  // SEND REQUEST
  async sendFriendRequest(fromUserId: string, toUserId: string) {
    if (fromUserId === toUserId)
      throw new BadRequestException('Cannot add yourself');

    const { userA, userB } = await this.getUsers(
      fromUserId,
      toUserId,
    );

    const exists = await this.friendshipModel.findOne({
      $or: [
        { from: userA._id, to: userB._id },
        { from: userB._id, to: userA._id },
      ],
      status: { $in: ['pending', 'accepted'] },
    });

    if (exists)
      throw new BadRequestException('Already requested');

    return this.friendshipModel.create({
      from: userA._id,
      to: userB._id,
    });
  }

  // ACCEPT
  async acceptFriendRequest(id: string, currentUserId: string) {
    const user = await this.userModel.findOne({
      userId: currentUserId,
    });

    if (!user)
      throw new BadRequestException('User not found');

    const friendship = await this.friendshipModel.findById(id);

    if (!friendship)
      throw new BadRequestException('Request not found');

    if (friendship.to.toString() !== user._id.toString())
      throw new ForbiddenException();

    // 🔥 CHECK LIMIT 20
    const currentUserFriendCount =
      await this.friendshipModel.countDocuments({
        status: 'accepted',
        $or: [
          { from: user._id },
          { to: user._id },
        ],
      });

    if (currentUserFriendCount >= 20)
      throw new BadRequestException('Đã đạt giới hạn bạn bè');

    // 🔥 Check người gửi cũng không vượt 20
    const senderFriendCount =
      await this.friendshipModel.countDocuments({
        status: 'accepted',
        $or: [
          { from: friendship.from },
          { to: friendship.from },
        ],
      });

    if (senderFriendCount >= 20)
      throw new BadRequestException(
        'Người gửi đã đạt giới hạn bạn bè',
      );

    friendship.status = 'accepted';
    await friendship.save();

    return this.friendshipModel
    .findById(friendship._id)
    .populate('from', 'name userId avatarUrl')
    .populate('to', 'name userId avatarUrl');
  }

  // REJECT
  async rejectFriendRequest(id: string, currentUserId: string) {
    const user = await this.userModel.findOne({
      userId: currentUserId,
    });

    if (!user)
      throw new BadRequestException('User not found');


    const friendship = await this.friendshipModel.findById(id);

    if (!friendship)
      throw new BadRequestException('Request not found');

    if (friendship.to.toString() !== user._id.toString())
      throw new ForbiddenException();

    return friendship.deleteOne();
  }

  // CANCEL REQUEST
  async cancelRequest(currentUserId: string, targetUserId: string) {
    const { userA, userB } = await this.getUsers(
      currentUserId,
      targetUserId,
    );

    const request = await this.friendshipModel.findOne({
      from: userA._id,
      to: userB._id,
      status: 'pending',
    });

    if (!request)
      throw new BadRequestException('Request not found');

    return request.deleteOne();
  }

  // REMOVE FRIEND
  async removeFriend(currentUserId: string, friendUserId: string) {
    const { userA, userB } = await this.getUsers(
      currentUserId,
      friendUserId,
    );

    return this.friendshipModel.findOneAndDelete({
      status: 'accepted',
      $or: [
        { from: userA._id, to: userB._id },
        { from: userB._id, to: userA._id },
      ],
    });
  }

  // LIST FRIENDS
  async getFriendsList(userId: string) {
    const user = await this.userModel.findOne({ userId });

    if (!user)
      throw new BadRequestException('User not found');

    return this.friendshipModel
      .find({
        status: 'accepted',
        $or: [{ from: user._id }, { to: user._id }],
      })
      .populate('from', 'name userId avatarUrl')
      .populate('to', 'name userId avatarUrl');
  }

  // PENDING RECEIVED
  async getPendingRequests(userId: string) {
    const user = await this.userModel.findOne({ userId });

    if (!user)
      throw new BadRequestException('User not found');


    return this.friendshipModel
      .find({ to: user._id, status: 'pending' })
      .populate('from', 'name userId avatarUrl');
  }

  // SENT REQUESTS
  async getSentRequests(userId: string) {
    const user = await this.userModel.findOne({ userId });

    if (!user)
      throw new BadRequestException('User not found');


    return this.friendshipModel
      .find({ from: user._id, status: 'pending' })
      .populate('to', 'name userId avatarUrl');
  }

  // CHECK STATUS (⭐ IMPORTANT)
  async checkStatus(userA: string, userB: string) {
    const { userA: a, userB: b } = await this.getUsers(
      userA,
      userB,
    );

    const relation = await this.friendshipModel.findOne({
      $or: [
        { from: a._id, to: b._id },
        { from: b._id, to: a._id },
      ],
    });

    if (!relation)
      return { status: 'none' };

    if (relation.status === 'accepted')
      return { status: 'accepted' };

    if (relation.status === 'pending') {
      if (relation.from.toString() === a._id.toString()) {
        return {
          status: 'pending_sent',
          requestId: relation._id,
        };
      }

      return {
        status: 'pending_received',
        requestId: relation._id,
      };
    }

    return { status: 'none' };
  }

  // COUNT FRIENDS
  async getFriendCount(userId: string) {
    const user = await this.userModel.findOne({ userId });

    if (!user)
      throw new BadRequestException('User not found');

    const count = await this.friendshipModel.countDocuments({
      status: 'accepted',
      $or: [
        { from: user._id },
        { to: user._id },
      ],
    });

    return { count };
  }
}
