export const DOCUMENT_RABBITMQ_SERVICE_KEY =
  'DOCUMENT_RABBITMQ_SERVICE' as const;
export const DATA_PROCESSING_RABBITMQ_QUEUE = 'rag_assignment_queue' as const;
export const DATA_PROCESSING_RABBITMQ_RESULT_QUEUE =
  'rag_assignment_queue_result' as const;
export const PROCESS_UPLOADED_DOCUMENT_ROUTING_KEY = 'document.upload' as const;
export const PROCESS_UPLOADED_LINK_ROUTING_KEY = 'link.upload' as const;
export const PROCESS_UPLOADED_LINK_RESULT_ROUTING_KEY =
  'link.upload.result' as const;
export const DATA_PROCESSING_RABBITMQ_RESULT_ROUTING_KEY =
  'datasource.processing.result' as const;

export const COMMON_GRPC_SERVICE_KEY = 'COMMON_GRPC_SERVICE' as const;
export const COMMON_PACKAGE = 'common' as const;
