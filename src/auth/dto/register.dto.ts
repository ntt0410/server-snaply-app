import { IsEmail, IsString, MinLength, Matches, IsOptional } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8, { message: 'Mật khẩu phải có ít nhất 8 ký tự' })
  @Matches(/^(?=.*[a-z])(?=.*\d).*$/, { message: 'Mật khẩu phải có ít nhất một chữ cái thường và một số!' })
  password: string;

  @IsOptional()
  @IsString()
  @Matches(/^[a-zA-Z0-9]+$/, {
    message: 'UserId chỉ được gồm chữ và số, không chứa khoảng trắng hoặc ký tự đặc biệt',
  })
  userId?: string;
}
