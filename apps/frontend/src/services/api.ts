import axios, { AxiosResponse } from 'axios';
import { UploadedDataSource } from '@/store/documentStore';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      const errorMessage = error.response.data?.message || 'Request failed';
      throw new Error(errorMessage);
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('No response received from server');
    } else {
      // Something else happened
      throw new Error('Request failed');
    }
  },
);

export interface UploadDocumentResponse {
  data: UploadedDataSource;
}

export interface UploadUrlRequest {
  url: string;
}

export interface UploadUrlResponse {
  data: UploadedDataSource;
}

export interface QueryDocumentRequest {
  query: string;
  documentId: string;
  sessionId?: string;
}

export interface QueryDocumentResponse {
  data: {
    response: string;
    documentId: string;
    sessionId?: string;
    timestamp: Date;
    metadata: Record<string, unknown>;
  };
}

export interface DataSourcesResponse {
  data: UploadedDataSource[];
}

export class ApiService {
  static async uploadDocument(file: File): Promise<UploadDocumentResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response: AxiosResponse<UploadDocumentResponse> =
      await apiClient.post('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

    return response.data;
  }

  static async uploadUrl(url: string): Promise<UploadUrlResponse> {
    const response: AxiosResponse<UploadUrlResponse> = await apiClient.post(
      '/documents/upload-url',
      { url },
    );

    return response.data;
  }

  static async queryDocument(
    request: QueryDocumentRequest,
  ): Promise<QueryDocumentResponse> {
    const response: AxiosResponse<QueryDocumentResponse> = await apiClient.post(
      '/documents/query',
      request,
    );

    return response.data;
  }

  static async getDataSources(): Promise<DataSourcesResponse> {
    const response: AxiosResponse<DataSourcesResponse> =
      await apiClient.get('/documents');

    return response.data;
  }

  static async getDocumentById(id: string): Promise<UploadDocumentResponse> {
    const response: AxiosResponse<UploadDocumentResponse> = await apiClient.get(
      `/documents/${id}`,
    );

    return response.data;
  }
}
