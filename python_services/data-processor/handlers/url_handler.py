"""
Handler for URL-based data sources.
Crawls web content and extracts text.
"""

import aiohttp
import asyncio
from typing import List, Dict, Any
from urllib.parse import urlparse
from bs4 import BeautifulSoup
from schemas import DocumentUploadMessage, DataSourceEnum
from .base import DocumentHandler
from logging_config import get_logger

logger = get_logger(__name__)


class URLHandler(DocumentHandler):
    """Handler for URL-based document processing."""
    
    def __init__(self):
        super().__init__()
        self.session: aiohttp.ClientSession = None
    
    async def _get_session(self) -> aiohttp.ClientSession:
        """Get or create aiohttp session."""
        if self.session is None or self.session.closed:
            timeout = aiohttp.ClientTimeout(total=30)
            self.session = aiohttp.ClientSession(timeout=timeout)
        return self.session
    
    async def can_handle(self, message: DocumentUploadMessage) -> bool:
        """Check if this handler can process URL-based messages."""
        return (
            message.dataSource == DataSourceEnum.LINK and 
            message.url is not None and 
            message.url.strip() != ""
        )
    
    async def process(self, message: DocumentUploadMessage) -> List[Dict[str, Any]]:
        """Crawl URL and extract text content."""
        try:
            self.logger.info("Processing URL", url=message.url, document_id=message.documentId)
            
            # Validate URL
            parsed_url = urlparse(message.url)
            if not parsed_url.scheme or not parsed_url.netloc:
                raise ValueError(f"Invalid URL format: {message.url}")
            
            # Fetch content
            session = await self._get_session()
            async with session.get(message.url) as response:
                if response.status != 200:
                    raise ValueError(f"Failed to fetch URL: {response.status} - {response.reason}")
                
                content_type = response.headers.get('content-type', '').lower()
                if 'text/html' not in content_type:
                    raise ValueError(f"Unsupported content type: {content_type}")
                
                html_content = await response.text()
            
            # Extract text using BeautifulSoup
            soup = BeautifulSoup(html_content, 'html.parser')
            
            # Remove script and style elements
            for script in soup(["script", "style"]):
                script.decompose()
            
            # Get text content
            text = soup.get_text()
            
            # Clean up text
            lines = (line.strip() for line in text.splitlines())
            chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
            text = ' '.join(chunk for chunk in chunks if chunk)
            
            if not text.strip():
                raise ValueError("No text content found in URL")
            
            # Create metadata
            metadata = self._create_chunk_metadata(message, 0, 1)
            metadata.update({
                "url": message.url,
                "domain": parsed_url.netloc,
                "title": soup.title.string if soup.title else None,
                "content_length": len(text)
            })
            
            self.logger.info("Successfully processed URL", 
                           url=message.url, 
                           content_length=len(text),
                           document_id=message.documentId)
            
            return [{
                "text": text,
                "metadata": metadata
            }]
            
        except Exception as e:
            self.logger.error("Failed to process URL", 
                            url=message.url, 
                            error=str(e),
                            document_id=message.documentId)
            raise
    
    async def close(self):
        """Close the aiohttp session."""
        if self.session and not self.session.closed:
            await self.session.close()
