// Original file: proto/common/common.proto

import type { ContentType as _common_ContentType, ContentType__Output as _common_ContentType__Output } from '../common/ContentType';

export interface DocumentMetadata {
  'documentId'?: (string);
  'filename'?: (string);
  'contentType'?: (_common_ContentType);
  'createdAt'?: (string);
  '_filename'?: "filename";
  '_contentType'?: "contentType";
  '_createdAt'?: "createdAt";
}

export interface DocumentMetadata__Output {
  'documentId'?: (string);
  'filename'?: (string);
  'contentType'?: (_common_ContentType__Output);
  'createdAt'?: (string);
}
