import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTenantDto {
  @ApiProperty({ example: 'Acme Academy' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'acme.learn.com' })
  @IsString()
  @IsOptional()
  @Matches(/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, { message: 'Invalid custom domain format.' })
  customDomain?: string;
}
