// Original file: proto/common/common.proto

export const ResponseStatus = {
  UNKNOWN: 0,
  SUCCESS: 1,
  FAILURE: 2,
} as const;

export type ResponseStatus =
  | 'UNKNOWN'
  | 0
  | 'SUCCESS'
  | 1
  | 'FAILURE'
  | 2

export type ResponseStatus__Output = typeof ResponseStatus[keyof typeof ResponseStatus]
