import { useMutation } from '@tanstack/react-query';
import { ApiService, QueryDocumentRequest } from '@/services/api';
import { useChatStore, ChatMessage } from '@/store/chatStore';

export interface QueryResult {
  response: string;
  documentId: string;
  sessionId?: string;
  timestamp: Date;
  metadata: Record<string, unknown>;
}

export const useDocumentQuery = () => {
  const { addMessage, setActiveSessionId } = useChatStore();

  const queryMutation = useMutation({
    mutationFn: async (request: {
      query: string;
      documentId: string;
      sessionId?: string;
    }) => {
      const queryRequest: QueryDocumentRequest = {
        query: request.query,
        documentId: request.documentId,
        sessionId: request.sessionId,
      };

      const response = await ApiService.queryDocument(queryRequest);
      return response.data;
    },
    onSuccess: (data, variables) => {
      // Store the message in the chat store
      if (data.sessionId) {
        const message: ChatMessage = {
          id: `${Date.now()}-${Math.random()}`,
          question: variables.query,
          answer: data.response,
          documentId: variables.documentId,
          sessionId: data.sessionId,
          timestamp: new Date(data.timestamp),
          metadata: data.metadata,
        };

        addMessage(message);

        // Update active session ID if it's not set
        setActiveSessionId(data.sessionId);
      }
    },
  });

  const queryDocument = (
    query: string,
    documentId: string,
    sessionId?: string,
  ) => {
    queryMutation.mutate({ query, documentId, sessionId });
  };

  const clearQueryResult = () => {
    queryMutation.reset();
  };

  return {
    queryDocument,
    isQuerying: queryMutation.isPending,
    queryResult: queryMutation.data || null,
    queryError: queryMutation.error?.message || null,
    clearQueryResult,
    reset: queryMutation.reset,
  };
};
