import { IsString, IsOptional, IsInt } from 'class-validator';

export class WhiteLabelDto {
  @IsString()
  @IsOptional()
  customDomain?: string;

  @IsString()
  @IsOptional()
  logoUrl?: string;

  @IsString()
  @IsOptional()
  faviconUrl?: string;

  @IsString()
  @IsOptional()
  primaryHex?: string;

  @IsString()
  @IsOptional()
  secondaryHex?: string;

  @IsString()
  @IsOptional()
  customCss?: string;

  @IsString()
  @IsOptional()
  emailSenderName?: string;

  @IsString()
  @IsOptional()
  smtpHost?: string;

  @IsInt()
  @IsOptional()
  smtpPort?: number;

  @IsString()
  @IsOptional()
  smtpUser?: string;

  @IsString()
  @IsOptional()
  smtpPass?: string;
}
