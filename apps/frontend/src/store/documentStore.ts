import { create } from 'zustand';

export interface UploadedDataSource {
  id: string;
  title: string;
  path: string;
  createdAt: Date;
  updatedAt: Date;
  dataSource: string;
  uploadStatus: 'SUCCESS' | 'FAILED' | 'PENDING';
  dataProcessingStatus: 'SUCCESS' | 'FAILED' | 'PENDING';
  errorMessage?: string;
}

interface DocumentState {
  dataSources: UploadedDataSource[];
  activeDocumentId: string | null;
  setDataSources: (dataSources: UploadedDataSource[]) => void;
  addDataSource: (dataSource: UploadedDataSource) => void;
  setActiveDocumentId: (documentId: string | null) => void;
}

export const useDocumentStore = create<DocumentState>((set) => ({
  dataSources: [],
  activeDocumentId: null,
  setDataSources: (dataSources) => set({ dataSources }),
  addDataSource: (dataSource) =>
    set((state) => ({
      dataSources: [...state.dataSources, dataSource],
    })),
  setActiveDocumentId: (documentId) => set({ activeDocumentId: documentId }),
}));
