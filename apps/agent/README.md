# AI Agent Service

This service provides an intelligent chatbot powered by LangChain.js and ChromaDB for document-based question answering.

## Features

- **Intelligent Document Q&A**: Uses LangChain.js with OpenAI to generate contextual answers from document content
- **Vector Search**: Leverages ChromaDB for semantic similarity search
- **Structured Responses**: Provides both conversational and structured responses
- **Confidence Scoring**: Calculates confidence levels for generated responses
- **Key Topic Extraction**: Automatically extracts relevant topics from documents
- **Source Attribution**: Tracks and provides source information for answers

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   gRPC Client   │───▶│ AgentGrpcController│───▶│  ChatbotService │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                                         │
                                                         ▼
                                                ┌─────────────────┐
                                                │  ChromaService  │
                                                └─────────────────┘
                                                         │
                                                         ▼
                                                ┌─────────────────┐
                                                │    ChromaDB     │
                                                └─────────────────┘
```

## Services

### ChatbotService

The core service that orchestrates the AI-powered document Q&A:

- **generateResponse()**: Main method that generates intelligent responses
- **generateConversationalResponse()**: Returns simple conversational answers
- **generateStructuredResponse()**: Returns detailed structured responses with metadata

### ChromaService

Handles document storage and retrieval:

- **insertDocument()**: Stores documents in ChromaDB with chunking
- **queryDocuments()**: Performs semantic search on stored documents

## Configuration

Create a `.env` file in the `apps/agent/` directory with the following variables:

```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-3.5-turbo
OPENAI_TEMPERATURE=0.7
OPENAI_MAX_TOKENS=1000

# ChromaDB Configuration
CHROMA_HOST=localhost
CHROMA_PORT=8000

# gRPC Configuration
GRPC_PORT=50051

# Chatbot Configuration
CHATBOT_MAX_CHUNKS=5
CHATBOT_CONFIDENCE_THRESHOLD=0.3
```

## API Endpoints

### QueryFromDocument

**gRPC Method**: `CommonGrpcService.QueryFromDocument`

**Request**:

```protobuf
message GetDocumentChunksRequest {
  string document_id = 1;
  string query = 2;
}
```

**Response**:

```protobuf
message GetDocumentChunksResponse {
  oneof response_type {
    StructuredOutput structured_output = 1;
    ConversationMessage conversation_message = 2;
  }
}
```

## Response Types

### Structured Output

- `answer`: AI-generated answer based on document content
- `relevantChunks`: Array of relevant document chunks
- `similarityScores`: Confidence scores for each chunk
- `keyTopics`: Extracted key topics from the content

### Conversation Message

- `message`: Simple conversational response
- `context`: Additional context information

## Usage Example

```typescript
// The service automatically handles:
// 1. Document retrieval from ChromaDB
// 2. Context preparation for LLM
// 3. AI response generation
// 4. Confidence calculation
// 5. Source attribution

const response = await chatbotService.generateResponse({
  query: 'What is machine learning?',
  documentId: 'doc_123',
});
```

## Error Handling

The service includes comprehensive error handling:

- **Fallback Responses**: If structured response fails, falls back to conversational response
- **Graceful Degradation**: Continues to work even if some components fail
- **Detailed Logging**: Comprehensive logging for debugging and monitoring

## Dependencies

- **LangChain.js**: AI/LLM orchestration framework
- **OpenAI**: Language model provider
- **ChromaDB**: Vector database for document storage
- **NestJS**: Application framework
- **gRPC**: Communication protocol

## Development

To start the service in development mode:

```bash
npm run start:agent:dev
```

To build the service:

```bash
npm run build:agent
```

## Monitoring

The service provides detailed logging for:

- Request/response cycles
- Error conditions
- Performance metrics
- Confidence scores
- Source attribution
