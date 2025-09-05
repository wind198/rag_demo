import { ApiProperty } from '@nestjs/swagger';
import { $Enums, UploadedData } from 'generated/prisma';

export class UploadDataResponseDto implements UploadedData {
  @ApiProperty({
    description: 'The ID of the uploaded data',
    example: '123',
  })
  id: string;

  @ApiProperty({
    description: 'The title of the uploaded data',
    example: 'Document 1',
  })
  title: string;

  @ApiProperty({
    description: 'The path of the uploaded data',
    example: 'documents/123/document.pdf',
  })
  path: string;

  @ApiProperty({
    description: 'The created at date of the uploaded data',
    example: '2021-01-01',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'The updated at date of the uploaded data',
    example: '2021-01-01',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'The data source of the uploaded data',
    example: 'DOCUMENT',
  })
  dataSource: $Enums.DataSource;

  @ApiProperty({
    description: 'The upload status of the uploaded data',
    example: 'SUCCESS',
  })
  uploadStatus: $Enums.UploadStatus;

  @ApiProperty({
    description: 'The error message of the uploaded data',
    example: 'Error message',
  })
  errorMessage: string;

  @ApiProperty({
    description: 'The data processing status of the uploaded data',
    example: 'SUCCESS',
  })
  dataProcessingStatus: $Enums.dataProcessingStatus;

  @ApiProperty({
    description: 'The mime type of the uploaded data',
    example: 'application/pdf',
  })
  mimeType: string;

  @ApiProperty({
    description: 'The metadata of the uploaded data',
    example: '{"key": "value"}',
  })
  metadata: Record<string, any>;
}
