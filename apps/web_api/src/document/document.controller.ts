import {
  BadRequestException,
  Controller,
  Get,
  Post,
  UploadedFile,
  UseInterceptors,
  Body,
  Param,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { createSingleItemResponseDto } from '@web_api/common/types/swagger/single-item-reponse';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { DocumentService } from './document.service';
import { QueryDocumentRequestDto } from '@web_api/document/dto/query-document.request';
import { UploadUrlRequestDto } from '@web_api/document/dto/upload-url.request';
import { EventPattern, Payload } from '@nestjs/microservices';
import { ProcessDataSourceResponse } from '@web_api/document/dto/process-datasource.response';
import { UploadedData } from 'generated/prisma';
import { QueryDocumentResponseDto } from '@web_api/document/dto/query-document.response';
import { createMultiItemsResponseDto } from '@web_api/common/types/swagger/multi-items-response';
import { UploadDataResponseDto } from '@web_api/document/dto/upload-data.response';
import { DATA_PROCESSING_RABBITMQ_RESULT_ROUTING_KEY } from '@web_api/common/constants/keys';

@ApiTags('Documents')
@Controller('documents')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @ApiOperation({ summary: 'Upload document file' })
  @ApiResponse({
    status: 201,
    description: 'The file has been successfully uploaded.',
    type: createSingleItemResponseDto(UploadDataResponseDto),
  })
  @ApiConsumes('multipart/form-data')
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
      storage: memoryStorage(),
    }),
  )
  async uploadDocument(
    @UploadedFile() file: any,
  ): Promise<{ data: UploadedData }> {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    // Validate file type
    const allowedMimeTypes = ['application/pdf', 'text/plain'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Invalid file type');
    }

    return { data: await this.documentService.uploadDocument(file) };
  }

  @ApiOperation({ summary: 'Upload document from URL' })
  @ApiResponse({
    status: 201,
    description: 'The URL has been successfully processed.',
    type: createSingleItemResponseDto(UploadDataResponseDto),
  })
  @Post('upload-url')
  async uploadUrl(
    @Body() uploadUrlRequest: UploadUrlRequestDto,
  ): Promise<{ data: UploadedData }> {
    return { data: await this.documentService.uploadUrl(uploadUrlRequest.url) };
  }

  @ApiOperation({ summary: 'Query a document with a question' })
  @ApiResponse({
    status: 200,
    description: 'The document has been successfully queried.',
    type: createSingleItemResponseDto(QueryDocumentResponseDto),
  })
  @Post('query')
  async queryDocument(
    @Body() queryRequest: QueryDocumentRequestDto,
  ): Promise<{ data: QueryDocumentResponseDto }> {
    return { data: await this.documentService.queryDocument(queryRequest) };
  }

  @ApiOperation({ summary: 'Get all uploaded data sources' })
  @ApiResponse({
    status: 200,
    description: 'All uploaded data sources retrieved successfully.',
    type: createMultiItemsResponseDto(UploadDataResponseDto),
  })
  @Get()
  async getAllUploadedDataSources(): Promise<{
    data: UploadDataResponseDto[];
  }> {
    return {
      data: (await this.documentService.getAllUploadedDataSources()) as UploadDataResponseDto[],
    };
  }

  @ApiOperation({ summary: 'Test gRPC connection directly' })
  @Get('test-grpc')
  async testGrpcConnection(): Promise<{
    success: boolean;
    response?: any;
    error?: string;
  }> {
    try {
      const testRequest = {
        documentId: 'test-document-id',
        query: 'test query',
        sessionId: 'test-session',
      };

      const response =
        await this.documentService.testGrpcConnection(testRequest);
      return { success: true, response };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @ApiOperation({ summary: 'Get an uploaded data source by ID' })
  @ApiResponse({
    status: 200,
    description: 'The uploaded data source has been successfully retrieved.',
    type: createSingleItemResponseDto(UploadDataResponseDto),
  })
  @Get(':id')
  async getUploadedData(@Param('id') id: string): Promise<{
    data: UploadDataResponseDto;
  }> {
    const match = await this.documentService.getUploadedData(id);
    if (!match) {
      throw new NotFoundException(`Uploaded data with ID ${id} not found`);
    }
    return { data: match as UploadDataResponseDto };
  }

  @EventPattern(DATA_PROCESSING_RABBITMQ_RESULT_ROUTING_KEY)
  async handleDataProcessingJobFinishNotification(
    @Payload() payload: ProcessDataSourceResponse,
  ): Promise<void> {
    await this.documentService.handleDataProcessingJobFinishNotification(
      payload,
    );
  }
}
