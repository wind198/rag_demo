# RAG Assignment - System Architecture

This document provides a comprehensive overview of the system architecture for the RAG (Retrieval-Augmented Generation) assignment project.

## System Overview

The RAG system is a microservices-based architecture that enables document processing, vector storage, and intelligent question-answering using AI. The system processes various document types, converts them into searchable vector embeddings, and provides contextual responses to user queries.

## Architecture Diagram

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Web API       │    │   Agent         │
│   (Next.js)     │◄──►│   (NestJS)      │◄──►│   (gRPC)        │
│   Port: 3001    │    │   Port: 3000    │    │   Port: 50051   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │                        │
                                ▼                        ▼
                       ┌─────────────────┐    ┌─────────────────┐
                       │   PostgreSQL    │    │   ChromaDB      │
                       │   Port: 5432    │    │   Port: 8000    │
                       └─────────────────┘    └─────────────────┘
                                ▲                        ▲
                                │                        │
                       ┌─────────────────┐    ┌─────────────────┐
                       │   RabbitMQ      │    │ Data Processor  │
                       │   Port: 5672    │◄──►│   (Python)      │
                       └─────────────────┘    └─────────────────┘
```

## Core Components

### 1. Frontend (Next.js)

- **Technology**: React 19, Next.js 15, TypeScript
- **Purpose**: User interface for document upload and chat interactions
- **Key Features**:
  - Document upload with drag-and-drop
  - Real-time chat interface
  - Document status tracking
  - Responsive design with Tailwind CSS

**Key Components**:

- `FileUploader`: Handles document uploads
- `QuestionForm`: Chat interface for user queries
- `DocumentStatusBadge`: Shows processing status
- `UploadedDataPanel`: Displays uploaded documents

### 2. Web API (NestJS)

- **Technology**: NestJS, TypeScript, Prisma ORM
- **Purpose**: REST API gateway and business logic layer
- **Key Features**:
  - Document management endpoints
  - File upload handling
  - gRPC client for agent communication
  - RabbitMQ integration for async processing

**Key Modules**:

- `DocumentModule`: Document CRUD operations and gRPC client integration
- `PrismaModule`: Database connection and ORM services
- `AppModule`: Main application module

**Key Components**:

- `CommonGrpcClientService`: gRPC client for agent communication
- `DocumentService`: Document business logic and file handling
- `PrismaService`: Database operations and ORM

### 3. Agent Service (gRPC Microservice)

- **Technology**: NestJS, gRPC, LangChain.js
- **Purpose**: AI-powered question answering and document retrieval
- **Key Features**:
  - Vector similarity search
  - Context-aware response generation
  - Integration with OpenAI/Google AI
  - Document chunking and embedding

**Key Services**:

- `ChatbotService`: Core AI logic and response generation
- `ChromaService`: Vector database operations

### 4. Data Processor (Python)

- **Technology**: Python 3.8+, asyncio, aio-pika
- **Purpose**: Asynchronous document processing and vectorization
- **Key Features**:
  - Multi-format document parsing (PDF, TXT, URLs)
  - Text chunking and preprocessing
  - Vector embedding generation
  - ChromaDB integration

**Key Components**:

- `DocumentProcessor`: Main processing orchestrator
- `ChromaService`: Vector database operations
- `TextChunker`: Document segmentation
- `FileHandler`: Document parsing logic

### 5. Data Storage

#### PostgreSQL

- **Purpose**: Relational data storage
- **Schema**: Managed by Prisma ORM
- **Key Entities**:
  - Users and authentication
  - Document metadata
  - Processing status tracking

#### ChromaDB

- **Purpose**: Vector database for embeddings
- **Features**:
  - Document chunk storage
  - Vector similarity search
  - Collection management
  - Metadata filtering

#### RabbitMQ

- **Purpose**: Message queue for async processing
- **Queues**:
  - `rag_assignment_queue`: Document processing requests
  - `data_processing_result`: Processing results

## Data Flow

### Document Upload Flow

1. User uploads document via Frontend
2. Web API receives file and stores metadata in PostgreSQL
3. Web API publishes processing message to RabbitMQ
4. Data Processor consumes message and processes document
5. Data Processor stores chunks and embeddings in ChromaDB
6. Data Processor publishes result back to Web API
7. Frontend receives status updates via polling

### Query Processing Flow

1. User submits question via Frontend
2. Web API forwards query to Agent service via gRPC
3. Agent service performs vector similarity search in ChromaDB
4. Agent service retrieves relevant document chunks
5. Agent service generates contextual response using AI
6. Response is returned to Frontend via Web API

## Technology Stack

### Backend Services

- **Runtime**: Node.js 22, Python 3.8+
- **Frameworks**: NestJS, FastAPI (Python)
- **Database**: PostgreSQL, ChromaDB
- **Message Queue**: RabbitMQ
- **AI/ML**: LangChain.js, OpenAI API
- **ORM**: Prisma
- **Communication**: gRPC, REST API

### Frontend

- **Framework**: Next.js 15, React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand, React Query
- **Forms**: React Hook Form

### Infrastructure

- **Containerization**: Docker, Docker Compose
- **Development**: Hot reload, TypeScript compilation
- **Code Quality**: ESLint, Prettier
- **Testing**: Jest, Testing Library

## Security Considerations

### Security

- CORS configuration
- Input validation and sanitization
- File upload validation
- API endpoint protection

### Data Protection

- Environment variable management
- API key security
- File upload validation
- SQL injection prevention (Prisma ORM)

## Scalability & Performance

### Horizontal Scaling

- Stateless microservices design
- Container-based deployment
- Load balancer ready
- Database connection pooling

### Performance Optimizations

- Async processing with RabbitMQ
- Vector database indexing
- Caching strategies
- Lazy loading in frontend

## Monitoring & Observability

### Logging

- Structured logging across all services
- Request/response tracking
- Error monitoring
- Performance metrics

### Health Checks

- Service health endpoints
- Database connectivity checks
- External service monitoring

## Development Workflow

### Code Organization

- Monorepo structure with shared libraries
- Type-safe gRPC communication
- Shared constants and utilities
- Consistent coding standards

### Testing Strategy

- Unit tests for business logic
- Integration tests for APIs
- E2E tests for user workflows
- Mock services for external dependencies

## Deployment Architecture

### Development Environment

- Docker Compose for local development
- Hot reload for rapid iteration
- Local database instances
- Mock external services

### Production Considerations

- Kubernetes deployment ready
- Environment-specific configurations
- Database migration strategies
- Backup and recovery procedures

## API Design

### REST API (Web API)

- RESTful endpoint design
- OpenAPI/Swagger documentation
- Consistent error handling
- Request/response validation

### gRPC API (Agent Service)

- Protocol Buffers for type safety
- Streaming support for large responses
- Service discovery integration
- Load balancing support

## Troubleshooting Guide

### Common Issues

- Service connectivity problems
- Database migration issues
- Vector search performance
- Memory usage optimization

### Debugging Tools

- Service logs and monitoring
- Database query analysis
- Network traffic inspection
- Performance profiling

This architecture provides a robust, scalable foundation for the RAG system while maintaining flexibility for future enhancements and improvements.
