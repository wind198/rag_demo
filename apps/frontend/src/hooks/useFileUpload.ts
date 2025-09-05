import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDocumentStore } from '@/store/documentStore';
import { ApiService } from '@/services/api';

export const useFileUpload = () => {
  const { addDataSource, setActiveDocumentId } = useDocumentStore();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      // Validate file type
      const allowedTypes = ['text/plain', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        throw new Error('Only .txt and .pdf files are allowed');
      }

      // Validate file size (5MB limit as per backend)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        throw new Error('File size must be less than 5MB');
      }

      return ApiService.uploadDocument(file);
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

  const uploadFile = (file: File) => {
    uploadMutation.mutate(file);
  };

  return {
    uploadFile,
    isUploading: uploadMutation.isPending,
    error: uploadMutation.error,
    reset: uploadMutation.reset,
  };
};
