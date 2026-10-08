import {
  Injectable,
  InternalServerErrorException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export interface StorageUploadResult {
  url: string;
  key: string;
  bucket: string;
  expiresInSeconds: number;
}

export interface StorageFileMetadata {
  contentType?: string;
  contentLength?: number;
  lastModified?: Date;
  eTag?: string;
}

@Injectable()
export class S3StorageService {
  private readonly logger = new Logger(S3StorageService.name);
  private s3Client: S3Client | null = null;
  private readonly bucket: string;
  private readonly region: string;

  constructor(private readonly configService: ConfigService) {
    this.region = this.configService.get<string>('AWS_REGION') || 'us-east-1';
    this.bucket =
      this.configService.get<string>('AWS_S3_BUCKET') ||
      this.configService.get<string>('AWS_S3_RAW_BUCKET') ||
      '';

    const accessKeyId = this.configService.get<string>('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>('AWS_SECRET_ACCESS_KEY');

    if (
      accessKeyId &&
      secretAccessKey &&
      accessKeyId !== 'dummy' &&
      secretAccessKey !== 'dummy' &&
      accessKeyId.trim().length > 0 &&
      secretAccessKey.trim().length > 0
    ) {
      this.s3Client = new S3Client({
        region: this.region,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
      this.logger.log(`S3StorageService initialized for region ${this.region} and bucket ${this.bucket}`);
    } else {
      this.logger.warn('AWS credentials not provided or using dummy values; S3 operations will report unconfigured.');
    }
  }

  isConfigured(): boolean {
    return this.s3Client !== null && Boolean(this.bucket && this.bucket.length > 0);
  }

  /**
   * Generates a tenant-isolated S3 key adhering to the structure:
   * tenants/{tenantId}/{category}/{timestamp}-{sanitizedFileName}
   */
  generateTenantKey(
    tenantId: string,
    category: 'videos' | 'documents' | 'certificates' | 'uploads',
    fileName: string,
  ): string {
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    return `tenants/${tenantId}/${category}/${Date.now()}-${sanitizedFileName}`;
  }

  /**
   * Generates a pre-signed URL for direct upload to S3 with tenant path isolation and MIME type validation.
   */
  async generatePresignedUploadUrl(
    tenantId: string,
    fileName: string,
    contentType: string,
    category: 'videos' | 'documents' | 'certificates' | 'uploads' = 'uploads',
    maxSizeBytes: number = 500 * 1024 * 1024, // 500MB default limit
  ): Promise<StorageUploadResult> {
    if (!this.isConfigured() || !this.s3Client) {
      throw new InternalServerErrorException(
        'AWS S3 is not configured. AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and AWS_S3_BUCKET are required.',
      );
    }

    // Validate MIME types based on category
    this.validateContentType(category, contentType);

    const key = this.generateTenantKey(tenantId, category, fileName);
    const expiresInSeconds = 3600; // 1 hour

    try {
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ContentType: contentType,
        Metadata: {
          tenantid: tenantId,
          category,
          originalfilename: fileName,
        },
      });

      const url = await getSignedUrl(this.s3Client, command, {
        expiresIn: expiresInSeconds,
      });

      return {
        url,
        key,
        bucket: this.bucket,
        expiresInSeconds,
      };
    } catch (error: any) {
      this.logger.error(`Failed to generate pre-signed upload URL: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to generate pre-signed upload URL');
    }
  }

  /**
   * Generates an expiring pre-signed URL for reading/downloading private content.
   */
  async generatePresignedDownloadUrl(
    tenantId: string,
    key: string,
    expiresInSeconds: number = 3600,
  ): Promise<string> {
    // Strict multi-tenant security verification on object key
    if (!key.startsWith(`tenants/${tenantId}/`)) {
      throw new BadRequestException('Access denied: Requested key does not belong to your tenant.');
    }

    if (!this.isConfigured() || !this.s3Client) {
      throw new InternalServerErrorException('AWS S3 is not configured.');
    }

    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      return await getSignedUrl(this.s3Client, command, {
        expiresIn: expiresInSeconds,
      });
    } catch (error: any) {
      this.logger.error(`Failed to generate pre-signed download URL for key ${key}: ${error.message}`);
      throw new InternalServerErrorException('Failed to generate pre-signed download URL');
    }
  }

  /**
   * Deletes an object while strictly enforcing tenant prefix isolation.
   */
  async deleteObject(tenantId: string, key: string): Promise<boolean> {
    if (!this.isConfigured() || !this.s3Client) {
      throw new InternalServerErrorException('AWS S3 is not configured.');
    }

    if (!key.startsWith(`tenants/${tenantId}/`)) {
      throw new BadRequestException('Access denied: Cannot delete object outside your tenant namespace.');
    }

    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });
      await this.s3Client.send(command);
      return true;
    } catch (error: any) {
      this.logger.error(`Failed to delete S3 object ${key}: ${error.message}`);
      throw new InternalServerErrorException('Failed to delete S3 object');
    }
  }

  /**
   * Retrieves object metadata verifying tenant path ownership.
   */
  async getObjectMetadata(tenantId: string, key: string): Promise<StorageFileMetadata> {
    if (!this.isConfigured() || !this.s3Client) {
      throw new InternalServerErrorException('AWS S3 is not configured.');
    }

    if (!key.startsWith(`tenants/${tenantId}/`)) {
      throw new BadRequestException('Access denied: Cannot access object outside your tenant namespace.');
    }

    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });
      const response = await this.s3Client.send(command);
      return {
        contentType: response.ContentType,
        contentLength: response.ContentLength,
        lastModified: response.LastModified,
        eTag: response.ETag,
      };
    } catch (error: any) {
      this.logger.error(`Failed to get S3 object metadata for ${key}: ${error.message}`);
      throw new InternalServerErrorException('Failed to get object metadata');
    }
  }

  private validateContentType(category: string, contentType: string): void {
    const videoMimes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm', 'video/mpeg'];
    const docMimes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];

    if (category === 'videos' && !videoMimes.includes(contentType.toLowerCase())) {
      throw new BadRequestException(`Invalid content type for video upload: ${contentType}. Supported: MP4, MOV, WEBM.`);
    }

    if (category === 'documents' && !docMimes.includes(contentType.toLowerCase())) {
      throw new BadRequestException(`Invalid content type for document upload: ${contentType}. Supported: PDF, DOCX, TXT.`);
    }
  }
}
