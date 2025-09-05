import { Controller, Logger } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { ChromaService } from './chroma.service';
import { ChatbotService } from './chatbot.service';
import { GetDocumentChunksRequest } from 'generated/proto/common/GetDocumentChunksRequest';
import { GetDocumentChunksResponse } from 'generated/proto/common/GetDocumentChunksResponse';

@Controller()
export class AgentGrpcController {
  private readonly logger = new Logger(AgentGrpcController.name);

  constructor(
    private readonly chromaService: ChromaService,
    private readonly chatbotService: ChatbotService,
  ) {}

  @GrpcMethod('CommonGrpcService', 'QueryFromDocument')
  async queryFromDocument(
    request: GetDocumentChunksRequest,
  ): Promise<GetDocumentChunksResponse> {
    try {
      this.logger.log(
        `Received query request for document: ${request.documentId}, query: ${request.query}`,
      );
      this.logger.log('Request details:', {
        documentId: request.documentId,
        query: request.query,
        sessionId: request.sessionId,
      });
      this.logger.log('Starting to process request...');

      // Use ChatbotService to generate intelligent responses
      const chatbotContext = {
        query: request.query,
        documentId: request.documentId,
      };

      // Generate structured response using the chatbot service
      const structuredResponse =
        await this.chatbotService.generateStructuredResponse(chatbotContext);

      if (structuredResponse.answer.length === 0) {
        return {
          structuredOutput: {
            answer: 'No relevant content found for your query.',
            similarityScores: [],
          },
        };
      }

      return {
        structuredOutput: {
          answer: structuredResponse.answer,
          similarityScores: structuredResponse.similarityScores,
        },
      };
    } catch (error) {
      this.logger.error('Error in queryFromDocument', error);

      // Fallback to conversational response if structured response fails
      try {
        const conversationalResponse =
          await this.chatbotService.generateConversationalResponse({
            query: request.query,
            documentId: request.documentId,
          });

        return {
          structuredOutput: {
            answer: conversationalResponse,
            similarityScores: [],
          },
        };
      } catch (fallbackError) {
        this.logger.error('Fallback response also failed', fallbackError);
        return {
          structuredOutput: {
            answer: 'An error occurred while processing your query.',
            similarityScores: [],
          },
        };
      }
    }
  }
}
