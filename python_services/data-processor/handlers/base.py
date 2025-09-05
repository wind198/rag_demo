"""
Base handler for document processing.
All document handlers should inherit from this class.
"""

from abc import ABC, abstractmethod
from typing import List, Dict, Any
from schemas import DocumentUploadMessage
from logging_config import get_logger

logger = get_logger(__name__)


class DocumentHandler(ABC):
    """Abstract base class for document handlers."""

    def __init__(self):
        self.logger = get_logger(self.__class__.__name__)

    @abstractmethod
    async def can_handle(self, message: DocumentUploadMessage) -> bool:
        """Check if this handler can process the given message."""
        pass

    @abstractmethod
    async def process(self, message: DocumentUploadMessage) -> List[Dict[str, Any]]:
        """
        Process the document and return text chunks.

        Returns:
            List of dictionaries containing:
            - text: str - The text content
            - metadata: dict - Additional metadata about the chunk
        """
        pass

    def _create_chunk_metadata(
        self, message: DocumentUploadMessage, chunk_index: int, total_chunks: int
    ) -> Dict[str, Any]:
        """Create metadata for a text chunk."""
        return {
            "document_id": message.documentId,
            "data_source": message.dataSource.value,
            "mime_type": message.mimeType,
            "chunk_index": chunk_index,
            "total_chunks": total_chunks,
            "url": message.url,
        }
