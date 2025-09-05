import type * as grpc from '@grpc/grpc-js';
import type { EnumTypeDefinition, MessageTypeDefinition } from '@grpc/proto-loader';

import type { CommonGrpcServiceClient as _common_CommonGrpcServiceClient, CommonGrpcServiceDefinition as _common_CommonGrpcServiceDefinition } from './common/CommonGrpcService';
import type { DocumentMetadata as _common_DocumentMetadata, DocumentMetadata__Output as _common_DocumentMetadata__Output } from './common/DocumentMetadata';
import type { GetDocumentChunksRequest as _common_GetDocumentChunksRequest, GetDocumentChunksRequest__Output as _common_GetDocumentChunksRequest__Output } from './common/GetDocumentChunksRequest';
import type { GetDocumentChunksResponse as _common_GetDocumentChunksResponse, GetDocumentChunksResponse__Output as _common_GetDocumentChunksResponse__Output } from './common/GetDocumentChunksResponse';
import type { StructuredOutput as _common_StructuredOutput, StructuredOutput__Output as _common_StructuredOutput__Output } from './common/StructuredOutput';

type SubtypeConstructor<Constructor extends new (...args: any) => any, Subtype> = {
  new(...args: ConstructorParameters<Constructor>): Subtype;
};

export interface ProtoGrpcType {
  common: {
    CommonGrpcService: SubtypeConstructor<typeof grpc.Client, _common_CommonGrpcServiceClient> & { service: _common_CommonGrpcServiceDefinition }
    ContentType: EnumTypeDefinition
    DocumentMetadata: MessageTypeDefinition<_common_DocumentMetadata, _common_DocumentMetadata__Output>
    GetDocumentChunksRequest: MessageTypeDefinition<_common_GetDocumentChunksRequest, _common_GetDocumentChunksRequest__Output>
    GetDocumentChunksResponse: MessageTypeDefinition<_common_GetDocumentChunksResponse, _common_GetDocumentChunksResponse__Output>
    ResponseStatus: EnumTypeDefinition
    StructuredOutput: MessageTypeDefinition<_common_StructuredOutput, _common_StructuredOutput__Output>
  }
}

