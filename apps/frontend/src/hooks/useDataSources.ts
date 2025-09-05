'use client';

import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useDocumentStore } from '@/store/documentStore';
import { ApiService } from '@/services/api';

export const useDataSources = () => {
  const { dataSources, setDataSources } = useDocumentStore();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['dataSources'],
    queryFn: async () => {
      const response = await ApiService.getDataSources();
      return response.data;
    },
    placeholderData: dataSources,
  });

  useEffect(() => {
    if (data) {
      setDataSources(data);
    }
  }, [data]);

  const refreshDataSources = () => {
    refetch();
  };

  return {
    dataSources: data || dataSources,
    isLoading,
    error: error?.message || null,
    refreshDataSources,
  };
};
