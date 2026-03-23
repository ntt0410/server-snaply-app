import { Controller, Post, Body, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CheckEmailDto } from './dto/check-email.dto';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('check-email')
  async checkEmail(@Body() dto: CheckEmailDto) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const valid = re.test(dto.email);

    if (!valid) return { valid: false, exists: false };

    const exists = await this.authService.existsByEmail(dto.email);
    return { valid: true, exists };
  }

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    try {
      const user = await this.authService.register(dto.email, dto.password, dto.userId);
      const { access_token, user: userData } = this.authService.login(user);
      return { valid: true, success: true, access_token, user: userData };
    } catch (error: any) {
      throw new HttpException(
        { valid: false, message: error.message || 'Đăng ký thất bại' },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    const user = await this.authService.validateUser(dto.email, dto.password);
    if (!user) {
      throw new HttpException(
        { valid: false, message: 'Thông tin đăng nhập không hợp lệ' },
        HttpStatus.UNAUTHORIZED,
      );
    }
    const { access_token, user: userData } = this.authService.login(user);
    return { valid: true, access_token, user: userData };
  }
}
