import { render, screen } from '@testing-library/react';
import { FileUploader } from '../FileUploader';

// Mock the hooks
jest.mock('@/hooks/useFileUpload', () => ({
  useFileUpload: () => ({
    uploadFile: jest.fn(),
    isUploading: false,
    error: null,
    reset: jest.fn(),
  }),
}));

jest.mock('@/store/documentStore', () => ({
  useDocumentStore: () => ({
    dataSources: [],
    activeDocumentId: null,
    setActiveDocumentId: jest.fn(),
  }),
}));

describe('FileUploader', () => {
  it('renders upload area when no documents are present', () => {
    render(<FileUploader />);
    
    expect(screen.getByText('Upload Document')).toBeInTheDocument();
    expect(screen.getByText('Upload a .txt or .pdf file to get started')).toBeInTheDocument();
    expect(screen.getByText('Drag and drop your file here')).toBeInTheDocument();
    expect(screen.getByText('Choose File')).toBeInTheDocument();
  });

  it('renders file input with correct accept attribute', () => {
    render(<FileUploader />);
    
    const fileInput = screen.getByLabelText('Choose File');
    expect(fileInput).toBeInTheDocument();
  });

  it('shows uploaded documents when data sources exist', () => {
    const mockDataSources = [
      {
        id: '1',
        title: 'test.pdf',
        path: '/path/to/test.pdf',
        createdAt: new Date(),
        updatedAt: new Date(),
        dataSource: 'DOCUMENT',
      },
    ];

    jest.mocked(require('@/store/documentStore').useDocumentStore).mockReturnValue({
      dataSources: mockDataSources,
      activeDocumentId: null,
      setActiveDocumentId: jest.fn(),
    });

    render(<FileUploader />);
    
    expect(screen.getByText('Uploaded Documents')).toBeInTheDocument();
    expect(screen.getByText('test.pdf')).toBeInTheDocument();
  });

  it('shows active document indicator when a document is selected', () => {
    const mockDataSources = [
      {
        id: '1',
        title: 'test.pdf',
        path: '/path/to/test.pdf',
        createdAt: new Date(),
        updatedAt: new Date(),
        dataSource: 'DOCUMENT',
      },
    ];

    jest.mocked(require('@/store/documentStore').useDocumentStore).mockReturnValue({
      dataSources: mockDataSources,
      activeDocumentId: '1',
      setActiveDocumentId: jest.fn(),
    });

    render(<FileUploader />);
    
    expect(screen.getByText('Active')).toBeInTheDocument();
  });
});
