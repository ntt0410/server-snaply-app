import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { UserDocument } from '../user/user.schema';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string) {
    const user = await this.userService.findByEmail(email);
    if (!user) return null;

    const matched = await bcrypt.compare(pass, user.password);
    if (matched) {
      return user;
    }
    return null;
  }

  login(user: UserDocument) {
    const payload = {
      sub: user._id.toString(),
      email: user.email,
      name: user.name ?? null,
      userId: user.userId ?? null,
      avatarUrl: user.avatarUrl ?? null,
      isActive: user.isActive ?? true,
      isBlocked: user.isBlocked ?? false,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name ?? null,
        userId: user.userId ?? null,
        avatarUrl: user.avatarUrl ?? null,
        isActive: user.isActive ?? true,
        isBlocked: user.isBlocked ?? false,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }

  async register(email: string, password: string, userId?: string) {
    const exists = await this.userService.findByEmail(email);
    if (exists) {
      throw new UnauthorizedException('Email đã được sử dụng rồi!');
    }

    if (userId) {
      const existsId = await this.userService.findByUserId(userId);
      if (existsId) {
        throw new UnauthorizedException('UserId đã tồn tại. Vui lòng chọn UserId khác.');
      }
    }

    const hashed = await bcrypt.hash(password, 10);
    const created = await this.userService.create(email, hashed, userId);
    return created;
  }

  async existsByEmail(email: string) {
    const user = await this.userService.findByEmail(email);
    return !!user;
  }
}
