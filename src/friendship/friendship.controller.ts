import {
  Controller,
  Post,
  Put,
  Delete,
  Get,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { FriendshipService } from './friendship.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('friends')
@UseGuards(JwtAuthGuard)
export class FriendshipController {
  constructor(private readonly friendshipService: FriendshipService) {}

  // send request
  @Post(':userId')
  send(@Request() req, @Param('userId') userId: string) {
    return this.friendshipService.sendFriendRequest(
      req.user.userId,
      userId,
    );
  }

  // accept
  @Put(':id/accept')
  accept(@Request() req, @Param('id') id: string) {
    return this.friendshipService.acceptFriendRequest(
      id,
      req.user.userId,
    );
  }

  // reject
  @Put(':id/reject')
  reject(@Request() req, @Param('id') id: string) {
    return this.friendshipService.rejectFriendRequest(
      id,
      req.user.userId,
    );
  }

  // cancel request
  @Delete('cancel/:userId')
  cancel(@Request() req, @Param('userId') userId: string) {
    return this.friendshipService.cancelRequest(
      req.user.userId,
      userId,
    );
  }

  // remove friend
  @Delete(':userId')
  remove(@Request() req, @Param('userId') userId: string) {
    return this.friendshipService.removeFriend(
      req.user.userId,
      userId,
    );
  }

  @Get()
  list(@Request() req) {
    return this.friendshipService.getFriendsList(req.user.userId);
  }

  @Get('pending')
  pending(@Request() req) {
    return this.friendshipService.getPendingRequests(req.user.userId);
  }

  @Get('sent')
  sent(@Request() req) {
    return this.friendshipService.getSentRequests(req.user.userId);
  }

  @Get('check/:userId')
  check(@Request() req, @Param('userId') userId: string) {
    return this.friendshipService.checkStatus(
      req.user.userId,
      userId,
    );
  }

  @Get('count/:userId')
  async getFriendCount(@Param('userId') userId: string) {
    return this.friendshipService.getFriendCount(userId);
  }
}
