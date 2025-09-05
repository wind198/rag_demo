import { Injectable, Logger } from '@nestjs/common';
import { ChromaClient, Collection } from 'chromadb';
import { map } from 'lodash';
import { getEnv } from 'share/constants/config';

export interface DocumentChunk {
  id: string;
  content: string;
  metadata: Record<string, any>;
  embedding?: number[];
  distance?: number;
}

export interface DocumentMetadata {
  document_id: string;
  data_source: string;
  mime_type: string;
  url?: string;
  word_count: number;
}

export interface InsertDocumentResult {
  numberOfChunks: number;
  status: 'SUCCESS' | 'FAILURE';
  errorMessage?: string;
}

@Injectable()
export class ChromaService {
  private readonly logger = new Logger(ChromaService.name);

  private client: ChromaClient;

  private collection: Collection;

  constructor() {
    // Initialize ChromaDB asynchronously
    this.initializeChromaDB().catch((error) => {
      this.logger.error('Failed to initialize ChromaDB in constructor', error);
    });
  }

  private async initializeChromaDB() {
    try {
      // Initialize ChromaDB client
      this.client = new ChromaClient({
        host: getEnv('CHROMA_HOST') as string,
        port: getEnv('CHROMA_PORT') as number,
      });

      // Get or create collection with embedding function
      this.collection = await this.client.getOrCreateCollection({
        name: 'document_chunks',
        metadata: {
          description: 'Document chunks for RAG system',
        },
        embeddingFunction: undefined, // Use default embedding function
      });

      this.logger.log('ChromaDB initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize ChromaDB', error);
      throw error;
    }
  }

  async insertDocument(
    content: string,
    metadata: Record<string, any>,
  ): Promise<InsertDocumentResult> {
    try {
      // Split content into chunks (simple splitting for now)
      const chunks = this.splitContentIntoChunks(content);

      // Prepare documents for insertion
      const documents = map(chunks, (chunk, index) => ({
        id: `${metadata.document_id}_chunk_${index}`,
        content: chunk,
        metadata: {
          ...metadata,
          chunk_index: index,
          total_chunks: chunks.length,
        },
      }));

      // Insert documents into ChromaDB
      await this.collection.add({
        ids: map(documents, (doc) => doc.id),
        documents: map(documents, (doc) => doc.content),
        metadatas: map(documents, (doc) => doc.metadata),
      });

      this.logger.log(
        `Successfully inserted document with ${chunks.length} chunks`,
      );

      return {
        numberOfChunks: chunks.length,
        status: 'SUCCESS',
      };
    } catch (error) {
      this.logger.error('Failed to insert document', error);
      return {
        numberOfChunks: 0,
        status: 'FAILURE',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async queryDocuments(
    query: string,
    documentId: string,
    limit: number = 5,
  ): Promise<DocumentChunk[]> {
    try {
      const whereClause: Record<string, any> = { document_id: documentId };

      const results = await this.collection.query({
        queryTexts: [query],
        nResults: limit,
        where: whereClause,
        include: ['documents', 'metadatas', 'distances'],
      });

      if (!results.documents || !results.metadatas) {
        return [];
      }

      const chunks: DocumentChunk[] = [];
      for (let i = 0; i < results.documents[0].length; i++) {
        const id = results.ids[0][i];
        const content = results.documents[0][i];
        const metadata = results.metadatas[0][i];
        const embedding = results.embeddings?.[0]?.[i];
        const distance = results.distances?.[0]?.[i];

        if (id && content && metadata) {
          chunks.push({
            id,
            content,
            metadata,
            embedding: embedding || undefined,
            distance: distance || undefined,
          });
        }
      }

      return chunks;
    } catch (error) {
      this.logger.error('Failed to query documents', error);
      return [];
    }
  }

  /**
   * Get all chunks for a specific document
   */
  async getAllDocumentChunks(documentId: string): Promise<DocumentChunk[]> {
    try {
      const whereClause: Record<string, any> = { document_id: documentId };

      const results = await this.collection.get({
        where: whereClause,
        include: ['documents', 'metadatas'],
      });

      if (!results.documents || !results.metadatas) {
        return [];
      }

      const chunks: DocumentChunk[] = [];
      for (let i = 0; i < results.documents.length; i++) {
        const id = results.ids[i];
        const content = results.documents[i];
        const metadata = results.metadatas[i];

        if (id && content && metadata) {
          chunks.push({
            id,
            content,
            metadata,
          });
        }
      }

      return chunks;
    } catch (error) {
      this.logger.error('Failed to get all document chunks', error);
      return [];
    }
  }

  private splitContentIntoChunks(content: string): string[] {
    // Simple sentence splitting: split by common sentence terminators
    // This handles periods, exclamation marks, and question marks
    const sentences = content
      .split(/(?<=[.!?])\s+/)
      .map((sentence) => sentence.trim())
      .filter((sentence) => sentence.length > 0);

    // If no sentences found or only one sentence, return the content as is
    if (sentences.length === 0) {
      return [content];
    }

    return sentences;
  }
}
