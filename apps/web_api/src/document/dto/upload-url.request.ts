import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUrl } from 'class-validator';

export class UploadUrlRequestDto {
  @ApiProperty({
    description: 'The URL to upload content from',
    example: 'https://example.com/document.pdf',
  })
  @IsString()
  @IsUrl()
  url: string;
}
