# Data Processor

A Python service that processes document upload messages from RabbitMQ, extracts text content, chunks it intelligently, and stores it in ChromaDB for RAG (Retrieval-Augmented Generation) systems.

## Features

- **Multi-format Support**: Handles PDF, TXT, and URL-based documents
- **Intelligent Text Chunking**: Uses spaCy NLP for sentence-aware chunking
- **Vector Storage**: Stores processed chunks in ChromaDB for semantic search
- **Async Processing**: Built with asyncio for high performance
- **Robust Error Handling**: Comprehensive logging and error recovery

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   RabbitMQ      │───▶│  Data Processor  │───▶│    ChromaDB     │
│   (Messages)    │    │                  │    │   (Vectors)     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌──────────────────┐
                       │  Text Chunking   │
                       │  (spaCy NLP)     │
                       └──────────────────┘
```

## Directory Structure

```
data-processor/
├── handlers/                 # Document type handlers
│   ├── __init__.py
│   ├── base.py              # Abstract base handler
│   ├── url_handler.py       # URL/web content handler
│   └── file_handler.py      # PDF/TXT file handler
├── services/                 # Core processing services
│   ├── __init__.py
│   ├── text_chunker.py      # NLP-based text chunking
│   ├── chroma_service.py    # ChromaDB integration
│   └── notification_service.py # RabbitMQ notifications to web_api
├── main.py                  # Main application entry point
├── document_processor.py    # Orchestrates the processing pipeline
├── schemas.py              # Pydantic data models
├── logging_config.py       # Logging configuration
├── requirements.txt        # Python dependencies
├── setup.py               # Setup script
├── test_setup.py          # Verification tests
├── test_notification.py   # Notification service tests
├── test_ack_nack.py       # ACK/NACK behavior tests
└── README.md              # This file
```

## Installation

1. **Activate your virtual environment** (recommended):

   ```bash
   source .venv/bin/activate  # or your preferred method
   ```

2. **Run the setup script**:

   ```bash
   python setup.py
   ```

   This will:
   - Install all Python dependencies
   - Download the spaCy English model
   - Verify the installation

3. **Manual installation** (if setup script fails):
   ```bash
   pip install -r requirements.txt
   python -m spacy download en_core_web_sm
   ```

## Configuration

Set these environment variables as needed:

```bash
# RabbitMQ Configuration
export RABBITMQ_URL="amqp://guest:guest@localhost:5672/"

# ChromaDB Configuration
export CHROMA_HOST="localhost"
export CHROMA_PORT="8000"
```

## Usage

1. **Start ChromaDB** (if not already running):

   ```bash
   # Using Docker
   docker run -p 8000:8000 chromadb/chroma

   # Or using the ChromaDB server
   chroma run --host localhost --port 8000
   ```

2. **Start RabbitMQ** (if not already running):

   ```bash
   # Using Docker
   docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
   ```

3. **Run the data processor**:
   ```bash
   poetry run python main.py
   ```

## Document Processing Pipeline

1. **Message Reception**: Receives `DocumentUploadMessage` from RabbitMQ
2. **Content Extraction**:
   - URLs: Crawls web content using aiohttp + BeautifulSoup
   - Files: Extracts text from PDF (PyPDF2) or TXT files
3. **Text Chunking**: Uses spaCy NLP for intelligent sentence-based chunking
4. **Vector Storage**: Stores chunks with metadata in ChromaDB
5. **Notification**: Sends processing result back to web_api via RabbitMQ

## Notification System

The system automatically notifies the web_api about processing results:

### Success Notifications

- **Queue**: `rag_assignment_queue` (same queue as web_api)
- **Exchange**: Default exchange
- **Routing Key**: `rag_assignment_queue` (queue name for default exchange)
- **Payload**:
  ```json
  {
    "success": true,
    "documentId": "uuid-string",
    "message": "Document processed and stored successfully",
    "chunkCount": 15
  }
  ```

### Error Notifications

- **Queue**: `rag_assignment_queue` (same queue as web_api)
- **Exchange**: Default exchange
- **Routing Key**: `rag_assignment_queue` (queue name for default exchange)
- **Payload**:
  ```json
  {
    "success": false,
    "documentId": "uuid-string",
    "message": "Document processing failed: error details"
  }
  ```

The web_api receives these notifications and updates the document status in the database accordingly.

## Message Acknowledgment (ACK/NACK)

The system implements explicit message acknowledgment for reliable message processing:

### ACK (Acknowledgment)

Messages are **ACKed** in the following cases:

- ✅ **Successful Processing**: After document is processed and stored successfully
- ✅ **Business Logic Failure**: After processing fails but error notification is sent (prevents infinite retries)

### NACK (Negative Acknowledgment)

Messages are **NACKed** in the following cases:

- ❌ **Validation Errors**: Malformed messages that don't match the schema (`requeue=False`)
- ❌ **JSON Parsing Errors**: Invalid JSON format (`requeue=False`)
- ❌ **Unexpected Errors**: System errors that might be temporary (`requeue=True`)

### Benefits

- **Reliability**: Prevents message loss during processing
- **Error Handling**: Distinguishes between recoverable and non-recoverable errors
- **Retry Logic**: Allows retries for temporary failures while avoiding infinite loops
- **Dead Letter Handling**: Malformed messages are not requeued, preventing system overload

## Supported Document Types

### URL Documents

- **Data Source**: `DataSourceEnum.LINK`
- **Processing**: Web scraping with HTML parsing
- **Metadata**: URL, domain, title, content length

### File Documents

- **Data Source**: `DataSourceEnum.DOCUMENT`
- **Supported Formats**: PDF, TXT
- **Processing**: Text extraction with encoding detection
- **Metadata**: File size, content length, MIME type

## Message Format

The service expects `DocumentUploadMessage` with this structure:

```json
{
  "documentId": "uuid-string",
  "dataSource": "DOCUMENT" | "LINK",
  "base64Content": "base64-encoded-content",  // For files
  "url": "https://example.com",               // For URLs
  "mimeType": "application/pdf"               // For files
}
```

## Text Chunking Strategy

The text chunker uses a two-tier approach:

1. **NLP-based Chunking** (preferred):
   - Uses spaCy for sentence boundary detection
   - Respects sentence boundaries for better semantic coherence
   - Configurable chunk size and overlap

2. **Simple Chunking** (fallback):
   - Word-boundary aware chunking
   - Sentence-end preference when possible
   - Used when spaCy model is unavailable

## Error Handling

- **Graceful Degradation**: Falls back to simple chunking if NLP fails
- **Comprehensive Logging**: Structured logging with context
- **Message Acknowledgment**: Only acknowledges successfully processed messages
- **Resource Cleanup**: Proper cleanup of HTTP sessions and connections

## Development

### Adding New Document Handlers

1. Create a new handler class inheriting from `DocumentHandler`
2. Implement `can_handle()` and `process()` methods
3. Add the handler to `DocumentProcessor`

### Customizing Text Chunking

Modify `TextChunker` class parameters:

- `max_chunk_size`: Maximum characters per chunk
- `overlap`: Character overlap between chunks
- `model_name`: spaCy model to use

## Monitoring

The service provides structured logging with:

- Processing status and timing
- Chunk counts and metadata
- Error details and stack traces
- Performance metrics

## Troubleshooting

### Common Issues

1. **spaCy model not found**:

   ```bash
   poetry run python -m spacy download en_core_web_sm
   ```

2. **ChromaDB connection failed**:
   - Ensure ChromaDB is running on the configured host/port
   - Check firewall settings

3. **RabbitMQ connection failed**:
   - Verify RabbitMQ is running
   - Check connection URL and credentials

4. **PDF processing errors**:
   - Ensure PyPDF2 is installed
   - Check if PDF is password-protected or corrupted

### Logs

The service uses structured logging. Check logs for:

- Processing status: `INFO` level
- Errors: `ERROR` level
- Warnings: `WARNING` level

## Performance Considerations

- **Async Processing**: All I/O operations are asynchronous
- **Connection Pooling**: HTTP sessions are reused
- **Memory Management**: Large files are processed in chunks
- **Batch Operations**: ChromaDB operations are batched when possible
