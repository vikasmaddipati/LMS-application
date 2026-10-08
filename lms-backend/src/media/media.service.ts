import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  MediaConvertClient,
  CreateJobCommand,
} from '@aws-sdk/client-mediaconvert';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MediaService {
  private s3Client: S3Client;
  private mediaConvertClient: MediaConvertClient;

  constructor(private readonly prisma: PrismaService) {
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    const hasCreds = Boolean(
      accessKeyId &&
        secretAccessKey &&
        accessKeyId !== 'dummy' &&
        secretAccessKey !== 'dummy',
    );

    this.s3Client = new S3Client({
      region: process.env.AWS_REGION || 'us-east-1',
      ...(hasCreds
        ? {
            credentials: {
              accessKeyId: accessKeyId!,
              secretAccessKey: secretAccessKey!,
            },
          }
        : {}),
    });

    const endpoint = process.env.AWS_MEDIACONVERT_ENDPOINT;
    this.mediaConvertClient = new MediaConvertClient({
      region: process.env.AWS_REGION || 'us-east-1',
      ...(endpoint && !endpoint.includes('dummy') ? { endpoint } : {}),
      ...(hasCreds
        ? {
            credentials: {
              accessKeyId: accessKeyId!,
              secretAccessKey: secretAccessKey!,
            },
          }
        : {}),
    });
  }

  async generatePresignedUrl(
    fileName: string,
    contentType: string,
    tenantId: string,
  ) {
    const bucket = process.env.AWS_S3_RAW_BUCKET || 'lms-raw-bucket';
    const key = `uploads/${tenantId}/${Date.now()}-${fileName}`;

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    });

    try {
      const url = await getSignedUrl(this.s3Client, command, {
        expiresIn: 3600,
      });
      return { url, key };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to generate pre-signed URL',
      );
    }
  }

  async triggerTranscodeJob(s3Key: string, lessonId: string) {
    const inputBucket = process.env.AWS_S3_RAW_BUCKET || 'lms-raw-bucket';
    const outputBucket =
      process.env.AWS_S3_PROCESSED_BUCKET || 'lms-processed-bucket';
    const inputPath = `s3://${inputBucket}/${s3Key}`;
    const outputPath = `s3://${outputBucket}/hls/${lessonId}/`;

    // AWS MediaConvert Job Template for HLS Multi-bitrate with AES-128
    const params = {
      Role:
        process.env.AWS_MEDIACONVERT_ROLE_ARN ||
        'arn:aws:iam::123456789:role/MediaConvertRole',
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
                SegmentLength: 10,
                MinSegmentLength: 0,
                Destination: outputPath,
                // DRM Setup
                Encryption: {
                  EncryptionMethod: 'AES128',
                  StaticKeyProvider: {
                    StaticKeyValue: 'dummy-key-value', // Handled dynamically in production via SPEKE
                    Url: `https://api.yourdomain.com/api/v1/media/drm/${lessonId}`,
                  },
                },
              },
            },
            Outputs: [
              {
                Preset:
                  'System-Ott_Hls_Ts_Avc_Aac_16x9_1080p_8.5Mbps_8500k_1080p',
              },
              {
                Preset:
                  'System-Ott_Hls_Ts_Avc_Aac_16x9_720p_5.0Mbps_5000k_720p',
              },
              {
                Preset:
                  'System-Ott_Hls_Ts_Avc_Aac_16x9_480p_2.0Mbps_2000k_480p',
              },
            ],
          },
        ],
      },
    };

    try {
      const command = new CreateJobCommand(params as any);
      const response = await this.mediaConvertClient.send(command);
      return { jobId: response.Job?.Id };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to trigger transcoder job',
      );
    }
  }
}
