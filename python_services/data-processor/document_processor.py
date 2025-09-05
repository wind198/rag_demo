"""
Main document processor that orchestrates the entire pipeline.
"""

from typing import List, Dict, Any, Optional
from schemas import DocumentUploadMessage  # type: ignore
from handlers.url_handler import URLHandler
from handlers.file_handler import FileHandler
from services.text_chunker import TextChunker
from services.chroma_service import ChromaService
from services.notification_service import NotificationService
from logging_config import get_logger
import aio_pika
from aio_pika.abc import AbstractChannel

logger = get_logger(__name__)


class DocumentProcessor:
    """Main processor that orchestrates document handling, chunking, and storage."""

    def __init__(
        self,
        max_chunk_size: int = 1000,
        chunk_overlap: int = 100,
        channel: Optional[AbstractChannel] = None,
    ):
        self.url_handler = URLHandler()
        self.file_handler = FileHandler()
        self.text_chunker = TextChunker()
        self.chroma_service = ChromaService()
        self.notification_service = (
            NotificationService(channel=channel) if channel else None
        )
        self.max_chunk_size = max_chunk_size
        self.chunk_overlap = chunk_overlap
        self.logger = get_logger(self.__class__.__name__)

    async def process_document(self, message: DocumentUploadMessage) -> Dict[str, Any]:
        """
        Process a document through the entire pipeline.

        Args:
            message: Document upload message

        Returns:
            Processing result with chunk count and metadata
        """
        try:
            self.logger.info(
                "Starting document processing",
                document_id=message.documentId,
                data_source=message.dataSource.value,
            )

            # Step 1: Extract text content using appropriate handler
            text_chunks = await self._extract_text_content(message)

            if not text_chunks:
                raise ValueError("No text content extracted from document")

            # Step 2: Chunk the text content
            all_chunks = []
            total_word_count = 0

            for chunk_data in text_chunks:
                text = chunk_data["text"]
                metadata = chunk_data["metadata"]
                total_word_count += len(text.split())

                # Chunk the text
                chunks = await self.text_chunker.chunk_text(
                    text=text,
                    max_chunk_size=self.max_chunk_size,
                    overlap=self.chunk_overlap,
                )

                # Add original metadata to each chunk
                for i, chunk in enumerate(chunks):
                    chunk["metadata"].update(metadata)
                    chunk["metadata"]["chunk_index"] = i
                    chunk["metadata"]["total_chunks"] = len(chunks)

                all_chunks.extend(chunks)

            # Step 3: Store chunks in ChromaDB with minimal metadata
            document_metadata = {
                "document_id": message.documentId,
                "data_source": message.dataSource.value,
                "mime_type": message.mimeType,
                "url": message.url,
                "word_count": total_word_count,
            }

            chunk_ids = await self.chroma_service.store_chunks(
                chunks=all_chunks, document_metadata=document_metadata
            )

            result = {
                "document_id": message.documentId,
                "total_chunks": len(all_chunks),
                "chunk_ids": chunk_ids,
                "word_count": total_word_count,
                "status": "success",
            }

            # Send success notification to web_api
            if self.notification_service:
                await self._send_processing_notification(
                    document_id=message.documentId,
                    success=True,
                    chunk_count=len(all_chunks),
                    message="Document processed and stored successfully",
                    metadata=document_metadata,
                )

            self.logger.info(
                "Document processing completed",
                document_id=message.documentId,
                total_chunks=len(all_chunks),
                word_count=total_word_count,
            )

            return result

        except Exception as e:
            error_message = str(e)
            self.logger.error(
                "Document processing failed",
                document_id=message.documentId,
                error=error_message,
            )

            # Send error notification to web_api
            if self.notification_service:
                await self._send_processing_notification(
                    document_id=message.documentId,
                    success=False,
                    message=f"Document processing failed: {error_message}",
                )

            return {
                "document_id": message.documentId,
                "status": "error",
                "error": error_message,
            }

    async def _extract_text_content(
        self, message: DocumentUploadMessage
    ) -> List[Dict[str, Any]]:
        """Extract text content using the appropriate handler."""
        # Try URL handler first
        if await self.url_handler.can_handle(message):
            return await self.url_handler.process(message)

        # Try file handler
        if await self.file_handler.can_handle(message):
            return await self.file_handler.process(message)

        raise ValueError(f"No handler available for message: {message.dataSource}")

    async def _send_processing_notification(
        self,
        document_id: str,
        success: bool,
        chunk_count: Optional[int] = None,
        message: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None,
    ) -> None:
        """
        Send processing notification to web_api via RabbitMQ.

        Args:
            document_id: ID of the processed document
            success: Whether processing was successful
            chunk_count: Number of chunks created (for successful processing)
            message: Optional message about the processing result
            metadata: Optional metadata to be stored in the database
        """
        if not self.notification_service:
            self.logger.warning(
                "Notification service not available, skipping notification",
                document_id=document_id,
            )
            return

        try:
            if success:
                await self.notification_service.send_success_notification(
                    document_id=document_id,
                    chunk_count=chunk_count or 0,
                    message=message or "Document processed successfully",
                    metadata=metadata,
                )
            else:
                await self.notification_service.send_error_notification(
                    document_id=document_id,
                    error_message=message or "Document processing failed",
                )

            self.logger.info(
                "Processing notification sent", document_id=document_id, success=success
            )

        except Exception as e:
            self.logger.error(
                "Failed to send processing notification",
                document_id=document_id,
                error=str(e),
            )

    async def cleanup(self):
        """Clean up resources."""
        if hasattr(self.url_handler, "close"):
            await self.url_handler.close()

        if self.notification_service and hasattr(self.notification_service, "close"):
            await self.notification_service.close()
