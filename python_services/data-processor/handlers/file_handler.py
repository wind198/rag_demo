"""
Handler for file-based data sources (PDF, TXT).
Extracts text content from uploaded files.
"""

import base64
import io
from typing import List, Dict, Any
from pathlib import Path
import PyPDF2
from schemas import DocumentUploadMessage, DataSourceEnum
from .base import DocumentHandler
from logging_config import get_logger

logger = get_logger(__name__)


class FileHandler(DocumentHandler):
    """Handler for file-based document processing."""
    
    async def can_handle(self, message: DocumentUploadMessage) -> bool:
        """Check if this handler can process file-based messages."""
        return (
            message.dataSource == DataSourceEnum.DOCUMENT and 
            message.base64Content is not None and 
            message.base64Content.strip() != ""
        )
    
    async def process(self, message: DocumentUploadMessage) -> List[Dict[str, Any]]:
        """Extract text content from base64 encoded file."""
        if message.base64Content is None:
            raise ValueError("Base64 content is required for file processing")
        try:
            self.logger.info("Processing file", 
                           mime_type=message.mimeType, 
                           document_id=message.documentId)
            
            # Decode base64 content
            try:
                file_content = base64.b64decode(message.base64Content)
            except Exception as e:
                raise ValueError(f"Failed to decode base64 content: {e}")
            
            # Extract text based on MIME type
            if message.mimeType == "application/pdf":
                text = await self._extract_pdf_text(file_content)
            elif message.mimeType == "text/plain":
                text = await self._extract_txt_text(file_content)
            else:
                raise ValueError(f"Unsupported MIME type: {message.mimeType}")
            
            if not text.strip():
                raise ValueError("No text content found in file")
            
            # Create metadata
            metadata = self._create_chunk_metadata(message, 0, 1)
            metadata.update({
                "file_size": len(file_content),
                "content_length": len(text)
            })
            
            self.logger.info("Successfully processed file", 
                           mime_type=message.mimeType,
                           content_length=len(text),
                           document_id=message.documentId)
            
            return [{
                "text": text,
                "metadata": metadata
            }]
            
        except Exception as e:
            self.logger.error("Failed to process file", 
                            mime_type=message.mimeType, 
                            error=str(e),
                            document_id=message.documentId)
            raise
    
    async def _extract_pdf_text(self, file_content: bytes) -> str:
        """Extract text from PDF content."""
        try:
            pdf_file = io.BytesIO(file_content)
            pdf_reader = PyPDF2.PdfReader(pdf_file)
            
            text_parts = []
            for page_num, page in enumerate(pdf_reader.pages):
                try:
                    page_text = page.extract_text()
                    if page_text.strip():
                        text_parts.append(page_text)
                except Exception as e:
                    self.logger.warning("Failed to extract text from PDF page", 
                                      page=page_num, error=str(e))
            
            return "\n\n".join(text_parts)
            
        except Exception as e:
            raise ValueError(f"Failed to extract text from PDF: {e}")
    
    async def _extract_txt_text(self, file_content: bytes) -> str:
        """Extract text from TXT content."""
        try:
            # Try different encodings
            encodings = ['utf-8', 'latin-1', 'cp1252', 'iso-8859-1']
            
            for encoding in encodings:
                try:
                    return file_content.decode(encoding)
                except UnicodeDecodeError:
                    continue
            
            # If all encodings fail, use utf-8 with error handling
            return file_content.decode('utf-8', errors='replace')
            
        except Exception as e:
            raise ValueError(f"Failed to extract text from TXT: {e}")
