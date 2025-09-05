'use client';

import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { ApiService } from '@/services/api';

interface UseDocumentOptions {
  enabled?: boolean;
  staleTime?: number;
  refetchInterval?: number | false;
  refetchIntervalInBackground?: boolean;
}

export const useDocument = (
  documentId: string,
  options: UseDocumentOptions = {},
) => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['document', documentId],
    queryFn: async () => {
      const response = await ApiService.getDocumentById(documentId);
      return response.data;
    },
    enabled: options.enabled !== false,
    staleTime: options.staleTime ?? 5 * 60 * 1000, // Default 5 minutes
    refetchInterval: options.refetchInterval ?? false,
    refetchIntervalInBackground: options.refetchIntervalInBackground ?? false,
  });

  const refreshDocument = useCallback(() => {
    refetch();
  }, [refetch]);

  return {
    document: data,
    isLoading,
    error: error?.message || null,
    refreshDocument,
  };
};
