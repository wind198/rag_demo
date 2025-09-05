// Original file: proto/common/common.proto

import type * as grpc from '@grpc/grpc-js'
import type { MethodDefinition } from '@grpc/proto-loader'
import type { GetDocumentChunksRequest as _common_GetDocumentChunksRequest, GetDocumentChunksRequest__Output as _common_GetDocumentChunksRequest__Output } from '../common/GetDocumentChunksRequest';
import type { GetDocumentChunksResponse as _common_GetDocumentChunksResponse, GetDocumentChunksResponse__Output as _common_GetDocumentChunksResponse__Output } from '../common/GetDocumentChunksResponse';

export interface CommonGrpcServiceClient extends grpc.Client {
  QueryFromDocument(argument: _common_GetDocumentChunksRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_common_GetDocumentChunksResponse__Output>): grpc.ClientUnaryCall;
  QueryFromDocument(argument: _common_GetDocumentChunksRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_common_GetDocumentChunksResponse__Output>): grpc.ClientUnaryCall;
  QueryFromDocument(argument: _common_GetDocumentChunksRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_common_GetDocumentChunksResponse__Output>): grpc.ClientUnaryCall;
  QueryFromDocument(argument: _common_GetDocumentChunksRequest, callback: grpc.requestCallback<_common_GetDocumentChunksResponse__Output>): grpc.ClientUnaryCall;
  queryFromDocument(argument: _common_GetDocumentChunksRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_common_GetDocumentChunksResponse__Output>): grpc.ClientUnaryCall;
  queryFromDocument(argument: _common_GetDocumentChunksRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_common_GetDocumentChunksResponse__Output>): grpc.ClientUnaryCall;
  queryFromDocument(argument: _common_GetDocumentChunksRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_common_GetDocumentChunksResponse__Output>): grpc.ClientUnaryCall;
  queryFromDocument(argument: _common_GetDocumentChunksRequest, callback: grpc.requestCallback<_common_GetDocumentChunksResponse__Output>): grpc.ClientUnaryCall;
  
}

export interface CommonGrpcServiceHandlers extends grpc.UntypedServiceImplementation {
  QueryFromDocument: grpc.handleUnaryCall<_common_GetDocumentChunksRequest__Output, _common_GetDocumentChunksResponse>;
  
}

export interface CommonGrpcServiceDefinition extends grpc.ServiceDefinition {
  QueryFromDocument: MethodDefinition<_common_GetDocumentChunksRequest, _common_GetDocumentChunksResponse, _common_GetDocumentChunksRequest__Output, _common_GetDocumentChunksResponse__Output>
}
