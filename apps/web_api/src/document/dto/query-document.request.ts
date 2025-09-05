import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class QueryDocumentRequestDto {
  @ApiProperty({
    description: 'The question or query to ask about the document',
    example: 'What are the main points discussed in this document?',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  query: string;

  @ApiProperty({
    description: 'The ID of the document to query',
    example: 'doc_1234567890_1234',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  documentId: string;

  @ApiProperty({
    description: 'The session ID for the chat conversation',
    example: 'session_1234567890_1234',
    type: String,
    required: false,
  })
  @IsString()
  @IsOptional()
  sessionId?: string;
}
