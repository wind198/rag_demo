import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { WithLogger } from '@web_api/common/providers/WithLogger';
import { PrismaService } from '@web_api/prisma/prisma.service';
import { getPublicDir } from '@web_api/common/helpers/others';
import { mkdir, readFile, writeFile } from 'fs/promises';
import path from 'path';
import {
  dataProcessingStatus,
  DataSource,
  UploadedData,
  UploadStatus,
} from 'generated/prisma';
import { CommonGrpcClientService } from './common-grpc-client.service';
import { GetDocumentChunksRequest } from '../../../../generated/proto/common/GetDocumentChunksRequest';
import { last } from 'lodash';
import { QueryDocumentRequestDto } from '@web_api/document/dto/query-document.request';
import {
  DATA_PROCESSING_RABBITMQ_RESULT_ROUTING_KEY,
  DOCUMENT_RABBITMQ_SERVICE_KEY,
  PROCESS_UPLOADED_DOCUMENT_ROUTING_KEY,
} from '@web_api/common/constants/keys';
import { ClientProxy, EventPattern, Payload } from '@nestjs/microservices';
import { getStringEnv } from 'share/constants/config';
import { UUID } from 'uuidjs';
import moment from 'moment';
import { lastValueFrom } from 'rxjs';
import { ProcessDataSourceRequest } from '@web_api/document/dto/process-datasource.request';
import { QueryDocumentResponseDto } from '@web_api/document/dto/query-document.response';
import { ProcessDataSourceResponse } from '@web_api/document/dto/process-datasource.response';

@Injectable()
export class DocumentService extends WithLogger {
  constructor(
    private readonly prisma: PrismaService,
    private readonly commonGrpcClient: CommonGrpcClientService,
    @Inject(DOCUMENT_RABBITMQ_SERVICE_KEY)
    private readonly rabbitMQClient: ClientProxy,
  ) {
    super();
  }

  async ensureDirectoryExists(dir: string): Promise<void> {
    await mkdir(dir, { recursive: true });
  }

  async uploadDocument(file: Express.Multer.File): Promise<UploadedData> {
    const documentId = UUID.generate();
    try {
      this.logger.log(`Uploading document: ${file.originalname}`);

      // Generate a unique document ID

      // Save the file to the file system

      const { extension } = this.getDocumentNameAndExtension(file.originalname);

      // Create the uploaded document record in the database
      const uploadedDocument = await this.prisma.prisma.uploadedData.create({
        data: {
          id: documentId,
          title: file.originalname,
          path: path.join(
            getStringEnv('UPLOADED_DOCUMENTS_DIR'),
            moment().format('YYYYMMDD'),
            `${documentId}.${extension}`,
          ),
          createdAt: new Date(),
          updatedAt: new Date(),
          dataSource: DataSource.DOCUMENT,
          mimeType: file.mimetype,
        },
      });
      await this.writeDocumentToDisk(uploadedDocument, file.buffer);

      await this.prisma.prisma.uploadedData.update({
        where: {
          id: documentId,
        },
        data: {
          uploadStatus: UploadStatus.SUCCESS,
        },
      });

      this.logger.log(
        `Document ${documentId} uploaded successfully to ${uploadedDocument.path}`,
      );

      // Send the document to the Python worker via RabbitMQ
      // This runs asynchronously to avoid blocking the upload response
      void this.sendDocumentToPythonWorker(uploadedDocument).catch((error) => {
        this.logger.error('Failed to send document to Python worker:', error);
      });

      return uploadedDocument;
    } catch (error) {
      this.logger.error(error);
      const matchDatasource = await this.prisma.prisma.uploadedData.findUnique({
        where: {
          id: documentId,
        },
      });
      if (matchDatasource) {
        await this.prisma.prisma.uploadedData.update({
          where: {
            id: documentId,
          },
          data: {
            uploadStatus: UploadStatus.FAILED,
            errorMessage: error.message,
          },
        });
      }
      throw new InternalServerErrorException({
        message: 'Failed to upload document',
      });
    }
  }

  async uploadUrl(url: string): Promise<UploadedData> {
    const documentId = UUID.generate();
    try {
      this.logger.log(`Uploading document from URL: ${url}`);

      // Create the uploaded document record in the database
      const uploadedDocument = await this.prisma.prisma.uploadedData.create({
        data: {
          id: documentId,
          title: url,
          path: url, // Store the URL as the path for LINK data sources
          createdAt: new Date(),
          updatedAt: new Date(),
          dataSource: DataSource.LINK,
          mimeType: null, // Will be determined by the Python worker
          uploadStatus: UploadStatus.SUCCESS,
        },
      });

      this.logger.log(
        `Document ${documentId} created successfully for URL: ${url}`,
      );

      // Send the URL to the Python worker via RabbitMQ
      // This runs asynchronously to avoid blocking the upload response
      void this.sendUrlToPythonWorker(uploadedDocument).catch((error) => {
        this.logger.error('Failed to send URL to Python worker:', error);
      });

      return uploadedDocument;
    } catch (error) {
      this.logger.error(error);
      const matchDatasource = await this.prisma.prisma.uploadedData.findUnique({
        where: { id: documentId },
      });
      if (matchDatasource) {
        await this.prisma.prisma.uploadedData.update({
          where: { id: documentId },
          data: {
            uploadStatus: UploadStatus.FAILED,
            errorMessage: error.message,
          },
        });
      }
      throw new InternalServerErrorException('Failed to upload URL');
    }
  }

  async writeDocumentToDisk(
    document: UploadedData,
    buffer: Buffer,
  ): Promise<void> {
    const filePath = document.path;
    const fullPath = path.join(getPublicDir(), filePath);
    await this.ensureDirectoryExists(path.dirname(fullPath));
    await writeFile(fullPath, buffer);
  }

  async getDocumentBuffer(document: UploadedData): Promise<string> {
    const filePath = document.path;
    const fullPath = path.join(getPublicDir(), filePath);
    const buffer = await readFile(fullPath);
    return buffer.toString('base64');
  }

  async sendDocumentToPythonWorker(document: UploadedData): Promise<void> {
    try {
      this.logger.log(
        `Sending document ${document.id} to Python worker via RabbitMQ`,
      );

      // Read the document content
      const base64Buffer = await this.getDocumentBuffer(document);

      // Prepare the RabbitMQ message
      const message: ProcessDataSourceRequest = {
        documentId: document.id,
        dataSource: DataSource.DOCUMENT,
        mimeType: document.mimeType,
        base64Content: base64Buffer,
      };

      // Send the message via RabbitMQ
      await lastValueFrom(
        this.rabbitMQClient.emit(
          PROCESS_UPLOADED_DOCUMENT_ROUTING_KEY,
          message,
        ),
      );

      this.logger.log(
        `Document ${document.id} successfully sent to Python worker via RabbitMQ`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send document ${document.id} via RabbitMQ:`,
        error,
      );
      // Note: We're not throwing the error here to avoid breaking the main upload flow
      // You might want to implement retry logic or dead letter queue here
      await this.prisma.prisma.uploadedData.update({
        where: { id: document.id },
        data: { dataProcessingStatus: dataProcessingStatus.FAILED },
      });
    }
  }

  async sendUrlToPythonWorker(document: UploadedData): Promise<void> {
    try {
      this.logger.log(
        `Sending URL ${document.id} to Python worker via RabbitMQ`,
      );

      // Prepare the RabbitMQ message for URL processing
      const message: ProcessDataSourceRequest = {
        documentId: document.id,
        dataSource: DataSource.LINK,
        url: document.path, // The URL is stored in the path field for LINK data sources
        mimeType: document.mimeType,
      };

      // Send the message via RabbitMQ
      await lastValueFrom(
        this.rabbitMQClient.emit(
          PROCESS_UPLOADED_DOCUMENT_ROUTING_KEY,
          message,
        ),
      );

      this.logger.log(
        `URL ${document.id} successfully sent to Python worker via RabbitMQ`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send URL ${document.id} via RabbitMQ:`,
        error,
      );
      // Note: We're not throwing the error here to avoid breaking the main upload flow
      // You might want to implement retry logic or dead letter queue here
      await this.prisma.prisma.uploadedData.update({
        where: { id: document.id },
        data: { dataProcessingStatus: dataProcessingStatus.FAILED },
      });
    }
  }

  /**
   * Queries a document with a specific question
   */
  async queryDocument(
    queryRequest: QueryDocumentRequestDto,
  ): Promise<QueryDocumentResponseDto> {
    try {
      this.logger.log(
        `Querying document ${queryRequest.documentId} with question: ${queryRequest.query}`,
      );

      // Verify the document exists
      const document = await this.prisma.prisma.uploadedData.findUnique({
        where: { id: queryRequest.documentId },
      });

      if (!document) {
        throw new NotFoundException(
          `Document with ID ${queryRequest.documentId} not found`,
        );
      }

      // Generate sessionId if not provided
      const sessionId = queryRequest.sessionId || UUID.generate();

      // Prepare the gRPC request
      const grpcRequest: GetDocumentChunksRequest = {
        documentId: queryRequest.documentId,
        query: queryRequest.query,
        sessionId: sessionId,
      };

      // Send the query via gRPC
      const grpcResponse =
        await this.commonGrpcClient.queryDocuments(grpcRequest);

      // Extract the response from the gRPC response
      let responseText = '';
      let metadata: Record<string, any> = {};

      if (grpcResponse.structuredOutput) {
        const structuredOutput = grpcResponse.structuredOutput;
        responseText =
          structuredOutput.answer || 'No structured output available';
        metadata = {
          similarityScores: structuredOutput.similarityScores || [],
        };
      } else {
        responseText = 'No response available from the document query';
      }

      const queryResponse: QueryDocumentResponseDto = {
        response: responseText,
        documentId: queryRequest.documentId,
        sessionId: sessionId,
        timestamp: new Date(),
        metadata,
      };

      this.logger.log(
        `Query completed for document ${queryRequest.documentId} with session ${sessionId}`,
      );

      return queryResponse;
    } catch (error) {
      this.logger.error(
        `Failed to query document ${queryRequest.documentId}:`,
        error,
      );
      throw new InternalServerErrorException({
        message: 'Failed to query document',
        error: error.message,
      });
    }
  }

  // /**
  //  * Helper method to get content type from file extension
  //  */
  // getContentTypeFromExtension(
  //   filename: string,
  // ): CommonProto.common.ContentType {
  //   const extension = toLower(last(filename.split('.')));

  //   switch (extension) {
  //     case 'pdf':
  //       return CommonProto.common.ContentType.CONTENT_TYPE_PDF;
  //     case 'txt':
  //       return CommonProto.common.ContentType.CONTENT_TYPE_TXT;
  //     default:
  //       throw new InternalServerErrorException({
  //         message: `Unsupported file extension: ${extension}`,
  //       });
  //   }
  // }

  /**
   * Get all uploaded data sources
   */
  async getAllUploadedDataSources(): Promise<UploadedData[]> {
    try {
      this.logger.log('Fetching all uploaded data sources');

      const documents = await this.prisma.prisma.uploadedData.findMany({
        orderBy: { createdAt: 'desc' },
      });

      this.logger.log(`Found ${documents.length} uploaded documents`);

      return documents;
    } catch (error) {
      this.logger.error('Failed to fetch uploaded data sources:', error);
      throw new InternalServerErrorException({
        message: 'Failed to fetch uploaded data sources',
        error: error.message,
      });
    }
  }

  getDocumentNameAndExtension(fileName: string): {
    name: string;
    extension: string;
  } {
    const extension = last(fileName.split('.'));
    const name = fileName.replace(`.${extension}`, '');
    return { name, extension };
  }

  @EventPattern(DATA_PROCESSING_RABBITMQ_RESULT_ROUTING_KEY)
  async handleDataProcessingJobFinishNotification(
    @Payload() payload: ProcessDataSourceResponse,
  ): Promise<void> {
    try {
      this.logger.log(
        `Handling data processing job finish notification for document ${payload.documentId}`,
      );

      // Prepare metadata with chunk count and existing metadata
      const updatedMetadata = {
        ...payload.metadata,
        ...(payload.chunkCount !== undefined && {
          chunkCount: payload.chunkCount,
        }),
      };

      await this.prisma.prisma.uploadedData.update({
        where: { id: payload.documentId },
        data: {
          dataProcessingStatus: payload.success
            ? dataProcessingStatus.SUCCESS
            : dataProcessingStatus.FAILED,
          errorMessage: payload.success ? null : payload.message,
          metadata: updatedMetadata,
        },
      });

      this.logger.log(
        `Successfully updated document ${payload.documentId} with processing status: ${payload.success ? 'SUCCESS' : 'FAILED'}`,
        { chunkCount: payload.chunkCount, hasMetadata: !!payload.metadata },
      );
    } catch (error) {
      this.logger.error(
        `Failed to handle data processing job finish notification for document ${payload.documentId}:`,
        error,
      );
    }
  }

  getUploadedData(id: string): Promise<UploadedData> {
    return this.prisma.prisma.uploadedData.findUnique({
      where: { id },
    });
  }

  async testGrpcConnection(request: any): Promise<any> {
    try {
      this.logger.log('Testing gRPC connection directly...');

      const grpcRequest: GetDocumentChunksRequest = {
        documentId: request.documentId,
        query: request.query,
        sessionId: request.sessionId,
      };

      const response = await this.commonGrpcClient.queryDocuments(grpcRequest);
      this.logger.log('gRPC test successful:', response);
      return response;
    } catch (error) {
      this.logger.error('gRPC test failed:', error);
      throw error;
    }
  }
}
