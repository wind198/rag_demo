import { Module } from '@nestjs/common';
import { ChromaService } from './chroma.service';
import { ChatbotService } from './chatbot.service';
import { AgentGrpcController } from './agent-grpc.controller';

@Module({
  controllers: [AgentGrpcController],
  providers: [ChromaService, ChatbotService],
  exports: [ChromaService, ChatbotService],
})
export class AgentModule {}
