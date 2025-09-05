import { render, screen } from '@testing-library/react';
import { QuestionForm } from '../QuestionForm';

// Mock the hooks
jest.mock('@/hooks/useDocumentQuery', () => ({
  useDocumentQuery: () => ({
    queryDocument: jest.fn(),
    isQuerying: false,
    queryResult: null,
    queryError: null,
    clearQueryResult: jest.fn(),
  }),
}));

jest.mock('@/store/documentStore', () => ({
  useDocumentStore: () => ({
    dataSources: [],
    activeDocumentId: null,
    setActiveDocumentId: jest.fn(),
  }),
}));

describe('QuestionForm', () => {
  it('renders question form with disabled state when no documents', () => {
    render(<QuestionForm />);
    
    expect(screen.getByText('Ask Questions')).toBeInTheDocument();
    expect(screen.getByText('Upload a document first to ask questions')).toBeInTheDocument();
    
    const textarea = screen.getByPlaceholderText('What would you like to know about this document?');
    expect(textarea).toBeDisabled();
    
    const submitButton = screen.getByText('Ask Question');
    expect(submitButton).toBeDisabled();
  });

  it('shows warning message when no documents are uploaded', () => {
    render(<QuestionForm />);
    
    expect(screen.getByText('Please upload a document first to enable the question form.')).toBeInTheDocument();
  });

  it('shows document selector when data sources exist', () => {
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

    render(<QuestionForm />);
    
    expect(screen.getByText('Select a document and ask questions about it')).toBeInTheDocument();
    expect(screen.getByText('Select Document')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Choose a document...')).toBeInTheDocument();
  });

  it('enables form when a document is selected', () => {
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

    render(<QuestionForm />);
    
    const textarea = screen.getByPlaceholderText('What would you like to know about this document?');
    expect(textarea).not.toBeDisabled();
    
    const submitButton = screen.getByText('Ask Question');
    expect(submitButton).not.toBeDisabled();
  });
});
