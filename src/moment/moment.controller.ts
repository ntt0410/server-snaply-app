import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Req,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MomentService } from './moment.service';

@Controller('moments')
export class MomentController {
  constructor(private momentService: MomentService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async createMoment(
    @Req() req: any,
    @Body() body: {
      imageUrl: string;
      publicId: string;
      caption?: string;
      visibleTo?: string[];
    },
  ) {
    if (!body.imageUrl || !body.publicId) {
      throw new BadRequestException('imageUrl & publicId required');
    }

    return {
      success: true,
      data: await this.momentService.createMoment(
        req.user.id,
        body.imageUrl,
        body.publicId,
        body.caption,
        body.visibleTo,
      ),
    };
  }
  
  @Get('feed/all')
  @UseGuards(JwtAuthGuard)
  async getFeedMoments(@Req() req: any) {
    const userId = req.user.id;
    const moments = await this.momentService.getFeedMoments(userId);
    return { success: true, data: moments };
  }


  @Get('user/:userId')
  async getMomentsByUser(
    @Param('userId') userId: string,
  ) {
    const moments = await this.momentService.getMomentsByUser(userId);
    return {
      success: true,
      data: moments,
    };
  }

  @Get(':momentId')
  async getMomentById(@Param('momentId') momentId: string) {
    const moment = await this.momentService.getMomentById(momentId);
    return {
      success: true,
      data: moment,
    };
  }

  @Post(':momentId/view')
  @UseGuards(JwtAuthGuard)
  async addView(
    @Param('momentId') momentId: string,
    @Req() req: any,
  ) {
    const userId = (req.user as any).id;
    await this.momentService.addView(momentId, userId);

    return {
      success: true,
      message: 'Đã ghi nhận lượt xem',
    };
  }

  @Delete(':momentId')
  @UseGuards(JwtAuthGuard)
  async deleteMoment(
    @Param('momentId') momentId: string,
    @Req() req: any,
  ) {
    const userId = (req.user as any).id;
    await this.momentService.deleteMoment(momentId, userId);

    return {
      success: true,
      message: 'Xóa ảnh thành công',
    };
  }

  @Post(':momentId/react')
  @UseGuards(JwtAuthGuard)
  async reactMoment(
    @Param('momentId') momentId: string,
    @Req() req: any,
    @Body() body: { emoji: string },
  ) {
    await this.momentService.toggleReaction(
      momentId,
      req.user.id,
      body.emoji,
    );

    return { success: true };
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/reactions')
  getReactions(
    @Param('id') momentId: string,
    @Req() req
  ) {
    return this.momentService.getReactions(momentId, req.user.id);
  }

  @Get(':momentId/views')
  @UseGuards(JwtAuthGuard)
  async getViews(
    @Param('momentId') momentId: string,
  ) {
    const views = await this.momentService.getMomentViews(momentId);

    return {
      success: true,
      data: views,
    };
  }
}
