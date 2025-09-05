import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDocumentStore } from '@/store/documentStore';
import { ApiService } from '@/services/api';

export const useUrlUpload = () => {
  const { addDataSource, setActiveDocumentId } = useDocumentStore();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (url: string) => {
      // Validate URL format
      try {
        new URL(url);
      } catch {
        throw new Error('Please enter a valid URL');
      }

      // Basic URL validation
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        throw new Error('URL must start with http:// or https://');
      }

      return ApiService.uploadUrl(url);
    },
    onSuccess: async (response) => {
      // Add the new data source to the store
      addDataSource(response.data);

      // Set the newly uploaded document as the active document
      setActiveDocumentId(response.data.id);

      // Invalidate and refetch data sources to get the updated list
      await queryClient.invalidateQueries({ queryKey: ['dataSources'] });
    },
  });

  const uploadUrl = (url: string) => {
    uploadMutation.mutate(url);
  };

  return {
    uploadUrl,
    isUploading: uploadMutation.isPending,
    error: uploadMutation.error,
    reset: uploadMutation.reset,
  };
};
