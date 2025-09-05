import { ApiProperty } from '@nestjs/swagger';

export class QueryDocumentResponseDto {
  @ApiProperty({
    description: 'The response of the query',
    example: 'The response of the query',
  })
  response: string;

  @ApiProperty({
    description: 'The ID of the document to query',
    example: 'doc_1234567890_1234',
  })
  documentId: string;

  @ApiProperty({
    description: 'The session ID for the chat conversation',
    example: 'session_1234567890_1234',
    required: false,
  })
  sessionId?: string;

  @ApiProperty({
    description: 'The timestamp of the query',
    example: '2021-01-01',
  })
  timestamp: Date;

  @ApiProperty({
    description: 'The metadata of the query',
    example: {
      relevant_chunks: ['The relevant chunks'],
      similarity_scores: [0.85],
      key_topics: ['The key topics'],
    },
  })
  metadata: Record<string, unknown>;
}
