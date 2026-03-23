import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UploadMomentDto {
  @IsNotEmpty({ message: 'Ảnh không được để trống' })
  image: Express.Multer.File;

  @IsOptional()
  @IsString()
  caption?: string;
}
