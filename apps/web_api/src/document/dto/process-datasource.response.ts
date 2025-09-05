import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ProcessDataSourceResponse {
  @ApiProperty({
    description: 'The success of the process',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'The document ID of the process',
    example: '123',
  })
  documentId: string;

  @ApiPropertyOptional({
    description: 'The message of the process',
    example: 'The process was successful',
  })
  message?: string;

  @ApiPropertyOptional({
    description: 'The number of chunks created during processing',
    example: 15,
  })
  chunkCount?: number;

  @ApiPropertyOptional({
    description: 'The metadata of the document',
    example: { wordCount: 1000, processingTime: '2.5s' },
  })
  metadata?: Record<string, any>;
}
