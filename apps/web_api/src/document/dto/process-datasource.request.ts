import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DataSource } from 'generated/prisma';

export class ProcessDataSourceRequest {
  @ApiProperty({
    description: 'The ID of the document',
    example: '123',
  })
  documentId: string;

  @ApiPropertyOptional({
    description: 'The base64 content of the document',
    example: '123',
  })
  base64Content?: string;

  @ApiPropertyOptional({
    description: 'The URL of the document',
    example: '123',
  })
  url?: string;

  @ApiPropertyOptional({
    description: 'The MIME type of the document',
    example: 'application/pdf',
  })
  mimeType?: string;

  @ApiProperty({
    description: 'The data source of the document',
    example: 'DOCUMENT',
  })
  dataSource: DataSource;
}
