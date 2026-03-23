import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CloudinaryService } from 'src/moment/cloudinary.service';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>,
  @InjectModel('Friendship') private friendshipModel: Model<any>,
  private cloudinaryService: CloudinaryService,
) {}

  async create(email: string, password: string, userId?: string) {
    const data: any = { email, password };
    if (userId) {
      data.userId = userId;
    }
    const created = new this.userModel(data);
    return created.save();
  }

  async findByEmail(email: string) {
    return this.userModel.findOne({ email }).exec();
  }

  async findById(id: string) {
    return this.userModel.findById(id).exec();
  }

  async findByUserId(userId: string) {
    return this.userModel.findOne({ userId }).exec();
  }

  async updateProfile(userId: string, updateData: UpdateProfileDto) {

    const user = await this.userModel.findOne({ userId });

    if (!user) return null;

    if (
      updateData.avatarPublicId !== undefined &&
      user.avatarPublicId &&
      user.avatarPublicId !== updateData.avatarPublicId
    ) {
      await this.cloudinaryService.deleteImage(user.avatarPublicId);
    }

    return this.userModel.findOneAndUpdate(
      { userId },
      { $set: updateData },
      { new: true }
    );
  }


  async blockUser(id: string) {
    return this.userModel.findByIdAndUpdate(id, { isBlocked: true }, { new: true }).exec();
  }

  async unblockUser(id: string) {
    return this.userModel.findByIdAndUpdate(id, { isBlocked: false }, { new: true }).exec();
  }

  async deactivateUser(id: string) {
    return this.userModel.findByIdAndUpdate(id, { isActive: false }, { new: true }).exec();
  }

  async activateUser(id: string) {
    return this.userModel.findByIdAndUpdate(id, { isActive: true }, { new: true }).exec();
  }

  async findAll() {
    return this.userModel.find().exec();
  }

  async searchUser(currentUserId: string, keyword: string) {

  const currentUser = await this.userModel.findOne({
      userId: currentUserId
    });

    if (!currentUser) return null;

    const friendships = await this.friendshipModel.find({
      $or: [
        { from: currentUser._id },
        { to: currentUser._id },
      ],
      status: 'accepted',
    });

    const excludeIds = friendships.map((f) =>
      f.from.toString() === currentUser._id.toString()
        ? f.to.toString()
        : f.from.toString()
    );

    const targetUser = await this.userModel.findOne({
      userId: keyword,
      isActive: true,
      isBlocked: false,
    }).select('userId name avatarUrl');

    if (!targetUser) return null;

    if (
      targetUser._id.toString() === currentUser._id.toString() ||
      excludeIds.includes(targetUser._id.toString())
    ) {
      return null;
    }

    return targetUser;
  }
}
