// Original file: proto/common/common.proto

export const ContentType = {
  CONTENT_TYPE_UNKNOWN: 0,
  CONTENT_TYPE_PDF: 1,
  CONTENT_TYPE_TXT: 2,
  CONTENT_TYPE_DOCX: 3,
  CONTENT_TYPE_MD: 4,
  CONTENT_TYPE_HTML: 5,
} as const;

export type ContentType =
  | 'CONTENT_TYPE_UNKNOWN'
  | 0
  | 'CONTENT_TYPE_PDF'
  | 1
  | 'CONTENT_TYPE_TXT'
  | 2
  | 'CONTENT_TYPE_DOCX'
  | 3
  | 'CONTENT_TYPE_MD'
  | 4
  | 'CONTENT_TYPE_HTML'
  | 5

export type ContentType__Output = typeof ContentType[keyof typeof ContentType]
