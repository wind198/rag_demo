import {
  Injectable,
  Inject,
  OnModuleInit,
  InternalServerErrorException,
} from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { WithLogger } from '@web_api/common/providers/WithLogger';
import { COMMON_GRPC_SERVICE_KEY } from '@web_api/common/constants/keys';
import { CommonGrpcServiceClient } from 'generated/proto/common/CommonGrpcService';
import { GetDocumentChunksRequest } from 'generated/proto/common/GetDocumentChunksRequest';
import { GetDocumentChunksResponse } from 'generated/proto/common/GetDocumentChunksResponse';

// Using Node.js util.promisify for gRPC calls
// import { promisify } from 'util';
import moment from 'moment';
import { CallOptions } from '@grpc/grpc-js';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class CommonGrpcClientService
  extends WithLogger
  implements OnModuleInit
{
  private commonGrpcService: CommonGrpcServiceClient;

  constructor(
    @Inject(COMMON_GRPC_SERVICE_KEY) private readonly grpcClient: ClientGrpc,
  ) {
    super();
  }

  onModuleInit() {
    this.commonGrpcService =
      this.grpcClient.getService<CommonGrpcServiceClient>('CommonGrpcService');
    this.logger.log('CommonGrpcClientService initialized');
    this.logger.log('gRPC client service available:', !!this.commonGrpcService);
    this.logger.log(
      'Available methods:',
      Object.getOwnPropertyNames(this.commonGrpcService || {}),
    );
  }

  /**
   * Queries document chunks from ChromaDB
   */
  async queryDocuments(
    request: GetDocumentChunksRequest,
  ): Promise<GetDocumentChunksResponse> {
    this.logger.log(
      `Querying documents for document_id: ${request.documentId}, query: ${request.query}`,
    );
    this.logger.log('gRPC service available:', !!this.commonGrpcService);
    this.logger.log(
      'QueryFromDocument method available:',
      !!this.commonGrpcService?.QueryFromDocument,
    );
    this.logger.log(
      'queryFromDocument method available:',
      !!this.commonGrpcService?.queryFromDocument,
    );

    if (!this.commonGrpcService) {
      throw new Error('gRPC service is not initialized');
    }

    if (!this.commonGrpcService.QueryFromDocument) {
      throw new Error(
        'QueryFromDocument method is not available on gRPC service',
      );
    }

    this.logger.log('Attempting gRPC call...');
    this.logger.log('gRPC client info:', {
      clientType: typeof this.grpcClient,
      // @ts-expect-error - getChannel is not defined in the ClientGrpc interface
      hasGetChannel: typeof this.grpcClient.getChannel,
      clientKeys: Object.keys(this.grpcClient),
    });

    // Set up a timeout to catch hanging calls
    const timeoutId = setTimeout(() => {
      this.logger.error('gRPC call timed out after 10 seconds');
    }, 10000);

    try {
      const response = await lastValueFrom(
        // @ts-expect-error - QueryFromDocument actually return observable
        this.commonGrpcService.QueryFromDocument(request, {
          deadline: moment().add(10, 'seconds').toDate(),
        } as CallOptions),
      );

      return response as GetDocumentChunksResponse;
    } catch (error_1) {
      clearTimeout(timeoutId);
      this.logger.error(
        `Failed to query document ${request.documentId}:`,
        error_1,
      );
      throw new InternalServerErrorException({
        message: 'Failed to query document',
        error: error_1.message,
      });
    }
  }
}
