import {
  Injectable,
  InternalServerErrorException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  MediaConvertClient,
  CreateJobCommand,
  GetJobCommand,
} from '@aws-sdk/client-mediaconvert';
import { S3StorageService } from './storage.service';
import { PrismaService } from '../prisma/prisma.service';

export interface TranscodeJobResult {
  jobId: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  outputPath: string;
  sourceKey: string;
  lessonId: string;
}

@Injectable()
export class MediaConvertService {
  private readonly logger = new Logger(MediaConvertService.name);
  private mediaConvertClient: MediaConvertClient | null = null;
  private readonly roleArn: string;
  private readonly endpoint: string;
  private readonly rawBucket: string;
  private readonly processedBucket: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly storageService: S3StorageService,
    private readonly prisma: PrismaService,
  ) {
    const region = this.configService.get<string>('AWS_REGION') || 'us-east-1';
    const accessKeyId = this.configService.get<string>('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>('AWS_SECRET_ACCESS_KEY');
    this.endpoint = this.configService.get<string>('AWS_MEDIACONVERT_ENDPOINT') || '';
    this.roleArn = this.configService.get<string>('AWS_MEDIACONVERT_ROLE_ARN') || '';
    this.rawBucket =
      this.configService.get<string>('AWS_S3_RAW_BUCKET') ||
      this.configService.get<string>('AWS_S3_BUCKET') ||
      '';
    this.processedBucket =
      this.configService.get<string>('AWS_S3_PROCESSED_BUCKET') ||
      this.configService.get<string>('AWS_S3_BUCKET') ||
      '';

    if (
      accessKeyId &&
      secretAccessKey &&
      accessKeyId !== 'dummy' &&
      secretAccessKey !== 'dummy' &&
      this.endpoint &&
      !this.endpoint.includes('dummy')
    ) {
      this.mediaConvertClient = new MediaConvertClient({
        region,
        endpoint: this.endpoint,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
      this.logger.log(`MediaConvertClient initialized with endpoint: ${this.endpoint}`);
    } else {
      this.logger.warn('AWS MediaConvert credentials or endpoint not provided; transcoding operations will report unconfigured.');
    }
  }

  isConfigured(): boolean {
    return (
      this.mediaConvertClient !== null &&
      Boolean(this.roleArn && this.endpoint && this.rawBucket && this.processedBucket)
    );
  }

  /**
   * Submits an AWS MediaConvert transcoding job generating multi-bitrate HLS (1080p, 720p, 480p).
   */
  async submitTranscodeJob(
    tenantId: string,
    lessonId: string,
    sourceS3Key: string,
  ): Promise<TranscodeJobResult> {
    if (!this.isConfigured() || !this.mediaConvertClient) {
      throw new InternalServerErrorException(
        'AWS MediaConvert is not configured. AWS_MEDIACONVERT_ENDPOINT, AWS_MEDIACONVERT_ROLE_ARN, and AWS credentials are required.',
      );
    }

    if (!sourceS3Key.startsWith(`tenants/${tenantId}/`)) {
      throw new BadRequestException('Security error: source video does not belong to tenant.');
    }

    const inputPath = `s3://${this.rawBucket}/${sourceS3Key}`;
    const destinationPath = `s3://${this.processedBucket}/tenants/${tenantId}/hls/${lessonId}/`;

    const jobParams = {
      Role: this.roleArn,
      UserMetadata: {
        tenantId,
        lessonId,
        sourceKey: sourceS3Key,
      },
      Settings: {
        Inputs: [
          {
            FileInput: inputPath,
            AudioSelectors: {
              'Audio Selector 1': { DefaultSelection: 'DEFAULT' },
            },
            VideoSelector: {},
          },
        ],
        OutputGroups: [
          {
            Name: 'Apple HLS',
            OutputGroupSettings: {
              Type: 'HLS_GROUP_SETTINGS',
              HlsGroupSettings: {
                SegmentLength: 6,
                MinSegmentLength: 0,
                Destination: destinationPath,
              },
            },
            Outputs: [
              {
                NameModifier: '_1080p',
                Preset: 'System-Ott_Hls_Ts_Avc_Aac_16x9_1080p_8.5Mbps_8500k_1080p',
              },
              {
                NameModifier: '_720p',
                Preset: 'System-Ott_Hls_Ts_Avc_Aac_16x9_720p_5.0Mbps_5000k_720p',
              },
              {
                NameModifier: '_480p',
                Preset: 'System-Ott_Hls_Ts_Avc_Aac_16x9_480p_2.0Mbps_2000k_480p',
              },
            ],
          },
        ],
      },
    };

    try {
      const command = new CreateJobCommand(jobParams as any);
      const response = await this.mediaConvertClient.send(command);
      const jobId = response.Job?.Id || '';

      this.logger.log(`Created MediaConvert job ${jobId} for lesson ${lessonId} under tenant ${tenantId}`);

      return {
        jobId,
        status: 'PROCESSING',
        outputPath: destinationPath,
        sourceKey: sourceS3Key,
        lessonId,
      };
    } catch (error: any) {
      this.logger.error(`MediaConvert job creation failed for lesson ${lessonId}: ${error.message}`, error.stack);
      throw new InternalServerErrorException(`Failed to submit transcoding job: ${error.message}`);
    }
  }

  /**
   * Queries MediaConvert for the status of an ongoing job.
   */
  async getJobStatus(jobId: string): Promise<{ status: string; errorMessage?: string }> {
    if (!this.isConfigured() || !this.mediaConvertClient) {
      throw new InternalServerErrorException('AWS MediaConvert is not configured.');
    }

    try {
      const command = new GetJobCommand({ Id: jobId });
      const response = await this.mediaConvertClient.send(command);
      return {
        status: response.Job?.Status || 'UNKNOWN',
        errorMessage: response.Job?.ErrorMessage,
      };
    } catch (error: any) {
      this.logger.error(`Failed to get MediaConvert job status for ${jobId}: ${error.message}`);
      throw new InternalServerErrorException('Failed to retrieve transcoding job status');
    }
  }
}
