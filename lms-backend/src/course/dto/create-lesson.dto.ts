import { IsString, IsOptional, IsBoolean, IsInt } from 'class-validator';

export class CreateLessonDto {
  @IsString()
  title: string;

  @IsBoolean()
  @IsOptional()
  isFreePreview?: boolean;

  @IsString()
  @IsOptional()
  videoUrl?: string;

  @IsInt()
  @IsOptional()
  durationSeconds?: number;
}

export class UpdateLessonDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsBoolean()
  @IsOptional()
  isFreePreview?: boolean;

  @IsString()
  @IsOptional()
  videoUrl?: string;

  @IsInt()
  @IsOptional()
  durationSeconds?: number;
}

export class CreateModuleDto {
  @IsString()
  title: string;
}

export class UpdateModuleDto {
  @IsString()
  @IsOptional()
  title?: string;
}
