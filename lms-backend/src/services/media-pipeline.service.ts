// @ts-nocheck
import { Injectable } from '@nestjs/common';
import {
  MediaConvertClient,
  CreateJobCommand,
} from '@aws-sdk/client-mediaconvert';
import OpenAI from 'openai';

@Injectable()
export class MediaPipelineService {
  private mediaConvert = new MediaConvertClient({
    region: process.env.AWS_REGION,
  });
  private openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  async triggerHlsTranscode(s3Key: string) {
    const command = new CreateJobCommand({
      Role: process.env.AWS_MEDIACONVERT_ROLE_ARN,
      Settings: {
        Inputs: [
          { FileInput: `s3://${process.env.AWS_S3_RAW_BUCKET}/${s3Key}` },
        ],
        OutputGroups: [
          {
            Name: 'HLS_Group',
            OutputGroupSettings: {
              Type: 'HLS_GROUP_SETTINGS',
              HlsGroupSettings: {
                Destination: `s3://${process.env.AWS_S3_PROCESSED_BUCKET}/hls/${s3Key}/`,
                SegmentLength: 6,
                Encryption: {
                  EncryptionType: 'AES128',
                  KeyRotationInterval: 60,
                },
              },
            },
            Outputs: [
              {
                NameModifier: '_1080p',
                VideoDescription: { Height: 1080, Bitrate: 5000000 },
              },
              {
                NameModifier: '_720p',
                VideoDescription: { Height: 720, Bitrate: 2500000 },
              },
            ],
          },
        ],
      },
    });

    return await this.mediaConvert.send(command);
  }

  async generateWhisperCaptions(fileBuffer: Buffer): Promise<string> {
    const file = new File([fileBuffer], 'audio.mp3', { type: 'audio/mp3' });
    const transcription = await this.openai.audio.transcriptions.create({
      file,
      model: 'whisper-1',
      response_format: 'vtt',
    });
    return transcription;
  }
}
