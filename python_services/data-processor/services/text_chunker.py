"""
Text chunking service using NLP for intelligent sentence splitting.
"""

import re
from typing import List, Dict, Any, Optional
from logging_config import get_logger

try:
    import spacy

    SPACY_AVAILABLE = True
except ImportError:
    SPACY_AVAILABLE = False
    spacy = None

logger = get_logger(__name__)


class TextChunker:
    """Service for chunking text into meaningful segments."""

    def __init__(self, model_name: str = "en_core_web_sm"):
        self.model_name = model_name
        self.nlp = None
        self.logger = get_logger(self.__class__.__name__)

    async def _load_model(self):
        if spacy is None:
            return

        """Load the spaCy model if not already loaded."""
        if not SPACY_AVAILABLE:
            self.logger.warning("spaCy not available, using simple chunking")
            self.nlp = None
            return

        if self.nlp is None and SPACY_AVAILABLE:
            try:
                self.nlp = spacy.load(self.model_name)
                self.logger.info("Loaded spaCy model", model=self.model_name)
            except OSError:
                self.logger.warning(
                    "spaCy model not found, falling back to simple chunking",
                    model=self.model_name,
                )
                self.nlp = None

    async def chunk_text(
        self, text: str, max_chunk_size: int = 1000, overlap: int = 100
    ) -> List[Dict[str, Any]]:
        """
        Chunk text into meaningful segments.

        Args:
            text: The text to chunk
            max_chunk_size: Maximum characters per chunk
            overlap: Number of characters to overlap between chunks

        Returns:
            List of chunk dictionaries with text and metadata
        """
        try:
            await self._load_model()

            if self.nlp is not None:
                return await self._chunk_with_nlp(text, max_chunk_size, overlap)
            else:
                return await self._chunk_simple(text, max_chunk_size, overlap)

        except Exception as e:
            self.logger.error("Failed to chunk text", error=str(e))
            # Fallback to simple chunking
            return await self._chunk_simple(text, max_chunk_size, overlap)

    async def _chunk_with_nlp(
        self, text: str, max_chunk_size: int, overlap: int
    ) -> List[Dict[str, Any]]:
        """Chunk text using spaCy NLP for intelligent sentence boundaries."""
        if self.nlp is None:
            raise ValueError("spaCy model not loaded")
        doc = self.nlp(text)

        chunks = []
        current_chunk = ""
        current_sentences = []

        for sent in doc.sents:
            sentence_text = sent.text.strip()
            if not sentence_text:
                continue

            # Check if adding this sentence would exceed max_chunk_size
            if (
                len(current_chunk) + len(sentence_text) + 1 > max_chunk_size
                and current_chunk
            ):
                # Save current chunk
                chunks.append(
                    {
                        "text": current_chunk.strip(),
                        "metadata": {
                            "chunk_type": "nlp_sentence_based",
                            "sentence_count": len(current_sentences),
                            "char_count": len(current_chunk),
                        },
                    }
                )

                # Start new chunk with overlap
                if overlap > 0 and current_chunk:
                    overlap_text = (
                        current_chunk[-overlap:]
                        if len(current_chunk) > overlap
                        else current_chunk
                    )
                    current_chunk = overlap_text + " " + sentence_text
                else:
                    current_chunk = sentence_text

                current_sentences = [sentence_text]
            else:
                # Add sentence to current chunk
                if current_chunk:
                    current_chunk += " " + sentence_text
                else:
                    current_chunk = sentence_text
                current_sentences.append(sentence_text)

        # Add the last chunk if it has content
        if current_chunk.strip():
            chunks.append(
                {
                    "text": current_chunk.strip(),
                    "metadata": {
                        "chunk_type": "nlp_sentence_based",
                        "sentence_count": len(current_sentences),
                        "char_count": len(current_chunk),
                    },
                }
            )

        self.logger.info(
            "Chunked text with NLP", total_chunks=len(chunks), total_chars=len(text)
        )

        return chunks

    async def _chunk_simple(
        self, text: str, max_chunk_size: int, overlap: int
    ) -> List[Dict[str, Any]]:
        """Simple chunking fallback when NLP is not available."""
        # Clean up text
        text = re.sub(r"\s+", " ", text.strip())

        chunks = []
        start = 0

        while start < len(text):
            end = start + max_chunk_size

            if end >= len(text):
                # Last chunk
                chunk_text = text[start:].strip()
            else:
                # Find a good break point (sentence end, paragraph, or word boundary)
                chunk_text = text[start:end]

                # Try to break at sentence end
                sentence_end = max(
                    chunk_text.rfind("."), chunk_text.rfind("!"), chunk_text.rfind("?")
                )
                if (
                    sentence_end > max_chunk_size * 0.7
                ):  # If sentence end is not too far back
                    chunk_text = text[start : start + sentence_end + 1].strip()
                    end = start + sentence_end + 1
                else:
                    # Break at word boundary
                    word_end = chunk_text.rfind(" ")
                    if (
                        word_end > max_chunk_size * 0.8
                    ):  # If word boundary is not too far back
                        chunk_text = text[start : start + word_end].strip()
                        end = start + word_end
                    else:
                        chunk_text = chunk_text.strip()

            if chunk_text:
                chunks.append(
                    {
                        "text": chunk_text,
                        "metadata": {
                            "chunk_type": "simple_word_boundary",
                            "char_count": len(chunk_text),
                        },
                    }
                )

            # Move start position with overlap
            start = end - overlap if overlap > 0 else end

        self.logger.info(
            "Chunked text with simple method",
            total_chunks=len(chunks),
            total_chars=len(text),
        )

        return chunks
