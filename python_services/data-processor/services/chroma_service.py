"""
ChromaDB service for storing and retrieving document chunks.
"""

import uuid
import os
from typing import List, Dict, Any, Optional
import chromadb
from chromadb.config import Settings
from logging_config import get_logger
from helpers import remove_none_fields

logger = get_logger(__name__)


class ChromaService:
    """Service for managing document chunks in ChromaDB."""

    def __init__(
        self,
        tenant: str = "default_tenant",
        database: str = "default_database",
        host: Optional[str] = None,
        port: Optional[int] = None,
        collection_name: str = "document_chunks",
    ):
        self.tenant = tenant
        self.database = database
        self.host = host or os.getenv("CHROMA_HOST", "localhost")
        self.port = port or int(os.getenv("CHROMA_PORT", "8000"))
        self.collection_name = collection_name
        self.client = None
        self.collection = None
        self.logger = get_logger(self.__class__.__name__)
        self.logger.info("ChromaService initialized", host=self.host, port=self.port)

    # async def ensure_default_tenant_database(self):
    #     """
    #     Ensure that a default tenant and database exist.
    #     Note: With ChromaDB server, tenants and databases are created automatically
    #     when first accessed, so we can skip the admin operations.
    #     """
    #     try:
    #         # For ChromaDB server mode, tenants and databases are created automatically
    #         # when first accessed, so we don't need to explicitly create them
    #         self.logger.info(
    #             "Skipping tenant/database creation - will be created automatically on first access",
    #             tenant=self.tenant,
    #             database=self.database,
    #         )
    #     except Exception as e:
    #         self.logger.error(
    #             "Failed to ensure default tenant/database",
    #             error=str(e),
    #             tenant=self.tenant,
    #             database=self.database,
    #         )
    #         raise

    async def initialize(self):
        """Initialize ChromaDB client and collection."""
        try:
            # Ensure default tenant and database exist first
            # await self.ensure_default_tenant_database()

            # Initialize ChromaDB client
            self.client = chromadb.HttpClient(
                host=self.host,
                port=self.port,
                settings=Settings(
                    is_persistent=False,  # Use server mode, not local persistent
                    allow_reset=True,
                ),
            )
            # Get or create collection
            try:
                self.collection = self.client.get_collection(name=self.collection_name)
                self.logger.info(
                    "Connected to existing ChromaDB collection",
                    collection=self.collection_name,
                    tenant=self.tenant,
                    database=self.database,
                )
            except Exception:
                # Collection doesn't exist, create it
                self.collection = self.client.create_collection(
                    name=self.collection_name,
                    metadata={"description": "Document chunks for RAG system"},
                )
                self.logger.info(
                    "Created new ChromaDB collection",
                    collection=self.collection_name,
                    tenant=self.tenant,
                    database=self.database,
                )

        except Exception as e:
            self.logger.error("Failed to initialize ChromaDB", error=str(e))
            raise

    async def store_chunks(
        self, chunks: List[Dict[str, Any]], document_metadata: Dict[str, Any]
    ) -> List[str]:
        """
        Store text chunks in ChromaDB.

        Args:
            chunks: List of chunk dictionaries with text and metadata
            document_metadata: Metadata about the source document

        Returns:
            List of chunk IDs that were stored
        """
        if not self.collection:
            raise ValueError("ChromaDB collection not initialized")

        try:
            # Prepare data for ChromaDB
            texts = []
            metadatas = []
            ids = []

            for i, chunk in enumerate(chunks):
                chunk_id = str(uuid.uuid4())

                # Combine chunk metadata with document metadata
                combined_metadata = {
                    **document_metadata,
                    **chunk.get("metadata", {}),
                    "chunk_id": chunk_id,
                }

                # Remove None fields from metadata
                cleaned_metadata = remove_none_fields(combined_metadata)

                texts.append(chunk["text"])
                metadatas.append(cleaned_metadata)
                ids.append(chunk_id)

            # Store in ChromaDB
            self.collection.add(documents=texts, metadatas=metadatas, ids=ids)

            self.logger.info(
                "Stored chunks in ChromaDB",
                chunk_count=len(chunks),
                document_id=document_metadata.get("document_id"),
            )

            return ids

        except Exception as e:
            self.logger.error(
                "Failed to store chunks in ChromaDB",
                error=str(e),
                document_id=document_metadata.get("document_id"),
            )
            raise

    async def search_chunks(
        self, query: str, n_results: int = 10, where: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        """
        Search for relevant chunks in ChromaDB.

        Args:
            query: Search query
            n_results: Number of results to return
            where: Optional metadata filter

        Returns:
            List of matching chunks with metadata and scores
        """
        if not self.collection:
            raise ValueError("ChromaDB collection not initialized")

        try:
            results = self.collection.query(
                query_texts=[query], n_results=n_results, where=where
            )

            # Format results
            formatted_results = []
            if results["documents"] and results["documents"][0]:
                for i, doc in enumerate(results["documents"][0]):
                    formatted_results.append(
                        {
                            "text": doc,
                            "metadata": (
                                results["metadatas"][0][i]
                                if results["metadatas"]
                                else {}
                            ),
                            "distance": (
                                results["distances"][0][i]
                                if results["distances"]
                                else None
                            ),
                            "id": results["ids"][0][i] if results["ids"] else None,
                        }
                    )

            self.logger.info(
                "Searched ChromaDB", query=query, results_count=len(formatted_results)
            )

            return formatted_results

        except Exception as e:
            self.logger.error("Failed to search ChromaDB", error=str(e))
            raise

    async def delete_document_chunks(self, document_id: str) -> int:
        """
        Delete all chunks for a specific document.

        Args:
            document_id: ID of the document to delete

        Returns:
            Number of chunks deleted
        """
        if not self.collection:
            raise ValueError("ChromaDB collection not initialized")

        try:
            # Find chunks for this document
            results = self.collection.get(where={"document_id": document_id})

            if results["ids"]:
                # Delete the chunks
                self.collection.delete(ids=results["ids"])

                self.logger.info(
                    "Deleted document chunks from ChromaDB",
                    document_id=document_id,
                    chunk_count=len(results["ids"]),
                )

                return len(results["ids"])
            else:
                self.logger.info(
                    "No chunks found for document", document_id=document_id
                )
                return 0

        except Exception as e:
            self.logger.error(
                "Failed to delete document chunks",
                error=str(e),
                document_id=document_id,
            )
            raise
