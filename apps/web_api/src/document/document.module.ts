import { Module, OnModuleInit } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { CommonGrpcClientService } from '@web_api/document/common-grpc-client.service';
import {
  COMMON_PACKAGE,
  COMMON_GRPC_SERVICE_KEY,
  DOCUMENT_RABBITMQ_SERVICE_KEY,
  DATA_PROCESSING_RABBITMQ_QUEUE,
} from '@web_api/common/constants/keys';
import { getProtoCommonPackage } from 'share/helpers/grpc';
import { getUploadedDocumentsDir } from '@web_api/common/helpers/others';
import { DocumentService } from '@web_api/document/document.service';
import { DocumentController } from '@web_api/document/document.controller';
import { getEnv, RABBITMQ_BASE_PROPS } from 'share/constants/config';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: DOCUMENT_RABBITMQ_SERVICE_KEY,
        transport: Transport.RMQ,
        options: {
          ...RABBITMQ_BASE_PROPS,
          queue: DATA_PROCESSING_RABBITMQ_QUEUE,
        },
      },
    ]),
    ClientsModule.register([
      {
        name: COMMON_GRPC_SERVICE_KEY,
        transport: Transport.GRPC,
        options: {
          package: COMMON_PACKAGE,
          protoPath: getProtoCommonPackage() + '/common.proto',
          url: getEnv('AGENT_GRPC_URL') as string,
        },
      },
    ]),
  ],
  controllers: [DocumentController],
  providers: [CommonGrpcClientService, DocumentService],
  exports: [CommonGrpcClientService, DocumentService],
})
export class DocumentModule implements OnModuleInit {
  constructor(private readonly documentService: DocumentService) {}

  async onModuleInit() {
    await this.documentService.ensureDirectoryExists(getUploadedDocumentsDir());
  }
}
