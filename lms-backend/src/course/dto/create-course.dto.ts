import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCourseDto {
  @ApiProperty({ example: 'Advanced React Native Architecture' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Learn how to build scalable apps.' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 49.99 })
  @IsNumber()
  @Min(0)
  price: number;
}

export class CreateSectionDto {
  @ApiProperty({ example: 'Module 1: Introduction' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  orderIndex: number;
}

export class CreateLessonDto {
  @ApiProperty({ example: 'Setting up the environment' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'uuid-of-section' })
  @IsString()
  @IsNotEmpty()
  sectionId: string;
}
