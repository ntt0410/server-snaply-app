import { IsOptional, IsString, IsUrl } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsString()
  @IsUrl()
  avatarUrl?: string | null;

  @IsOptional()
  @IsString()
  avatarPublicId?: string | null;
}
