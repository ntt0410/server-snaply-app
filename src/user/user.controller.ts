import { Controller, Get, Put, Param, UseGuards, Request, Body, BadRequestException, NotFoundException, Query, Req } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Request as ExpressRequest } from 'express';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Request() req: ExpressRequest & { user?: { userId?: string } }) {
    const userId = req.user?.userId;
    if (!userId) return { email: null, id: null };
    const user = await this.userService.findByUserId(userId);
    return {
      _id: user?._id,
      email: user?.email,
      name: user?.name,
      userId: user?.userId,
      avatarUrl: user?.avatarUrl,
      avatarPublicId: user?.avatarPublicId,
      isActive: user?.isActive,
      isBlocked: user?.isBlocked,
      createdAt: user?.createdAt,
      updatedAt: user?.updatedAt,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Put('me')
  async updateProfile(
    @Request() req: ExpressRequest & { user?: { userId?: string } },
    @Body() updateData: UpdateProfileDto,
  ) {
    const userId = req.user?.userId;
    if (!userId) throw new BadRequestException('User not authenticated');

    const user = await this.userService.updateProfile(userId, updateData);
    return {
      _id: user?._id,
      email: user?.email,
      name: user?.name,
      userId: user?.userId,
      avatarUrl: user?.avatarUrl,
      avatarPublicId: user?.avatarPublicId,
      isActive: user?.isActive,
      isBlocked: user?.isBlocked,
      createdAt: user?.createdAt,
      updatedAt: user?.updatedAt,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('search')
  async searchUser(
    @Query('q') keyword: string,
    @Req() req
  ) {
    return this.userService.searchUser(req.user.userId, keyword);
  }

  @Get('check/:userId')
  async checkUserId(@Param('userId') userId: string) {
    const exists = await this.userService.findByUserId(userId);
    return { exists: !!exists };
  }

  @Get(':userId')
  async getProfile(@Param('userId') userId: string) {
    const user = await this.userService.findByUserId(userId);
    if (!user) throw new BadRequestException('User not found');

    return {
      _id: user._id,
      name: user.name,
      userId: user.userId,
      avatarUrl: user.avatarUrl,
      avatarPublicId: user.avatarPublicId,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
