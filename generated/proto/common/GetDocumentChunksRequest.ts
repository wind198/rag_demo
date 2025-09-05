// Original file: proto/common/common.proto


export interface GetDocumentChunksRequest {
  'documentId'?: (string);
  'query'?: (string);
  'sessionId'?: (string);
  '_sessionId'?: "sessionId";
}

export interface GetDocumentChunksRequest__Output {
  'documentId'?: (string);
  'query'?: (string);
  'sessionId'?: (string);
}
