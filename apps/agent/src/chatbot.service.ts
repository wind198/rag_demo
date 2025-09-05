import { Injectable, Logger } from '@nestjs/common';
import { ChromaService, DocumentChunk } from './chroma.service';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import {
  ChatPromptTemplate,
  SystemMessagePromptTemplate,
  HumanMessagePromptTemplate,
} from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { RunnableSequence } from '@langchain/core/runnables';
import { BufferMemory } from 'langchain/memory';
import { BaseMessage } from '@langchain/core/messages';
import { getEnv, getNumberEnv } from 'share/constants/config';

export interface ChatbotResponse {
  answer: string;
  confidence: number;
}

export interface ChatbotContext {
  query: string;
  documentId?: string;
  conversationHistory?: BaseMessage[];
  sessionId?: string;
}

@Injectable()
export class ChatbotService {
  private readonly logger = new Logger(ChatbotService.name);

  private llm: ChatGoogleGenerativeAI;

  private chatPromptTemplate: ChatPromptTemplate;

  // Store conversation memories by session ID
  private conversationMemories: Map<string, BufferMemory> = new Map();

  constructor(private readonly chromaService: ChromaService) {
    this.initializeLLM();
    this.initializePromptTemplate();
  }

  private initializeLLM() {
    try {
      this.llm = new ChatGoogleGenerativeAI({
        model: getEnv('GEMINI_MODEL') as string,
        temperature: getNumberEnv('GEMINI_TEMPERATURE'),
        apiKey: getEnv('GEMINI_API_KEY') as string,
        maxOutputTokens: getNumberEnv('GEMINI_MAX_TOKENS'),
      });
      this.logger.log('Google Gemini LLM initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize Google Gemini LLM', error);
      throw error;
    }
  }

  private initializePromptTemplate() {
    this.chatPromptTemplate = ChatPromptTemplate.fromMessages([
      SystemMessagePromptTemplate.fromTemplate(`
You are a helpful AI assistant that answers questions based on the provided context from documents.

Context Information:
{context}

Previous conversation:
{chat_history}

Instructions:
1. Answer the question based on the provided context
2. Use the document content as your primary source
3. Be concise but comprehensive in your response
4. If you reference specific information, mention which chunk or section it came from
5. If the question cannot be answered with the available context, say so clearly
6. Consider the conversation history to provide contextually relevant responses
`),
      HumanMessagePromptTemplate.fromTemplate('{question}'),
    ]);
  }

  private getOrCreateMemory(sessionId: string): BufferMemory {
    if (!this.conversationMemories.has(sessionId)) {
      const memory = new BufferMemory({
        memoryKey: 'chat_history',
      });
      this.conversationMemories.set(sessionId, memory);
    }
    return this.conversationMemories.get(sessionId);
  }

  private async loadConversationHistory(
    memory: BufferMemory,
    conversationHistory?: BaseMessage[],
  ): Promise<void> {
    if (conversationHistory && conversationHistory.length > 0) {
      // Clear existing memory and load the provided history
      await memory.clear();
      for (const message of conversationHistory) {
        await memory.chatHistory.addMessage(message);
      }
    }
  }

  async clearConversationMemory(sessionId: string): Promise<void> {
    if (this.conversationMemories.has(sessionId)) {
      const memory = this.conversationMemories.get(sessionId);
      await memory.clear();
      this.conversationMemories.delete(sessionId);
    }
  }

  async getConversationHistory(sessionId: string): Promise<string> {
    if (this.conversationMemories.has(sessionId)) {
      const memory = this.conversationMemories.get(sessionId);
      const memoryVariables = await memory.loadMemoryVariables({});
      return memoryVariables.chat_history || '';
    }
    return '';
  }

  async generateResponse(context: ChatbotContext): Promise<ChatbotResponse> {
    try {
      this.logger.log(`Generating response for query: ${context.query}`);

      // Retrieve relevant document chunks
      let chunks = await this.chromaService.queryDocuments(
        context.query,
        context.documentId,
        5,
      );

      // If no relevant chunks found and we have a documentId, get all chunks
      if (chunks.length === 0 && context.documentId) {
        chunks = await this.chromaService.getAllDocumentChunks(
          context.documentId,
        );
      }

      // Prepare context from chunks
      const contextText = this.prepareContextFromChunks(chunks);

      // Calculate confidence based on similarity scores and chunk relevance
      const confidence = this.calculateConfidence(chunks);

      // Generate response using LangChain with conversation memory
      const response = await this.generateLLMResponse(
        context.query,
        contextText,
        context.sessionId,
        context.conversationHistory,
      );

      return {
        answer: response,
        confidence,
      };
    } catch (error) {
      this.logger.error('Error generating chatbot response', error);
      return {
        answer:
          'I apologize, but I encountered an error while processing your question. Please try again.',
        confidence: 0,
      };
    }
  }

  private async generateLLMResponse(
    question: string,
    context: string,
    sessionId?: string,
    conversationHistory?: BaseMessage[],
  ): Promise<string> {
    try {
      let memory: BufferMemory | null = null;

      // Get or create memory for the session
      memory = this.getOrCreateMemory(sessionId);
      await this.loadConversationHistory(memory, conversationHistory);

      // Create the chain with or without memory
      let chain: RunnableSequence;

      if (memory) {
        // Chain with conversation memory
        chain = RunnableSequence.from([
          {
            context: () => context,
            question: (input: any) => input.question,
            chat_history: async () => {
              const memoryVariables = await memory.loadMemoryVariables({});
              return memoryVariables.chat_history || '';
            },
          },
          this.chatPromptTemplate,
          this.llm,
          new StringOutputParser(),
        ]);
      } else {
        // Chain without memory (fallback)
        chain = RunnableSequence.from([
          this.chatPromptTemplate,
          this.llm,
          new StringOutputParser(),
        ]);
      }

      const response = await chain.invoke({
        question,
        context,
      });

      // Save the conversation to memory
      if (memory) {
        await memory.saveContext({ question }, { answer: response });
      }

      return response.trim();
    } catch (error) {
      this.logger.error('Error generating LLM response', error);
      throw error;
    }
  }

  private prepareContextFromChunks(chunks: DocumentChunk[]): string {
    let contextText = '';

    // Add chunk content if available
    if (chunks.length > 0) {
      contextText += 'Document Content:\n';
      contextText += chunks
        .map((chunk, index) => {
          const source =
            chunk.metadata.filename ||
            chunk.metadata.document_id ||
            'Unknown source';
          return `[Chunk ${index + 1}: ${source}]\n${chunk.content}\n`;
        })
        .join('\n---\n\n');
    } else {
      // If no chunks found, provide a helpful message
      contextText += `No content was found for your query.`;
    }

    return contextText;
  }

  private calculateConfidence(chunks: DocumentChunk[]): number {
    let confidence = 0;

    // Base confidence from chunks
    if (chunks.length > 0) {
      const baseConfidence = Math.min(chunks.length / 5, 1); // More chunks = higher confidence

      // Adjust based on chunk quality (length, content richness)
      const avgChunkLength =
        chunks.reduce((sum, chunk) => sum + chunk.content.length, 0) /
        chunks.length;
      const lengthFactor = Math.min(avgChunkLength / 200, 1); // Normalize to 200 chars

      confidence = baseConfidence * 0.7 + lengthFactor * 0.3;
    }

    return Math.round(confidence * 100) / 100;
  }

  async generateConversationalResponse(
    context: ChatbotContext,
  ): Promise<string> {
    try {
      const response = await this.generateResponse(context);

      if (response.confidence < 0.3) {
        return `I found some information related to your question, but I'm not entirely confident in my response. ${response.answer}`;
      }

      return response.answer;
    } catch (error) {
      this.logger.error('Error generating conversational response', error);
      return 'I apologize, but I encountered an error while processing your question. Please try again.';
    }
  }

  async generateStructuredResponse(context: ChatbotContext): Promise<{
    answer: string;
    similarityScores: number[];
  }> {
    try {
      // Retrieve relevant document chunks with similarity scores
      let chunks = await this.chromaService.queryDocuments(
        context.query,
        context.documentId,
        5,
      );

      // If no relevant chunks found and we have a documentId, get all chunks
      if (chunks.length === 0 && context.documentId) {
        chunks = await this.chromaService.getAllDocumentChunks(
          context.documentId,
        );
      }

      // Prepare context from chunks
      const contextText = this.prepareContextFromChunks(chunks);

      // Generate answer using the context
      const answer = await this.generateLLMResponse(
        context.query,
        contextText,
        context.sessionId,
        context.conversationHistory,
      );

      // Extract similarity scores from chunks (convert distances to similarity scores)
      const similarityScores = chunks
        .map((chunk) => chunk.distance)
        .filter((distance): distance is number => distance !== undefined)
        .map((distance) => 1 - distance); // Convert distance to similarity (1 - distance)

      return {
        answer,
        similarityScores,
      };
    } catch (error) {
      this.logger.error('Error generating structured response', error);
      return {
        answer:
          'I apologize, but I encountered an error while processing your question. Please try again.',
        similarityScores: [],
      };
    }
  }
}
