import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AgentModule } from './agent.module';
import { getProtoCommonPackage } from 'share/helpers/grpc';

async function bootstrap() {
  // Create the gRPC microservice with configuration
  const url = '0.0.0.0:50051';
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AgentModule,
    {
      transport: Transport.GRPC,
      options: {
        package: 'common',
        protoPath: getProtoCommonPackage() + '/common.proto',
        url: url,
      },
    },
  );

  // Configuration is loaded in the module

  await app.listen();
  console.log(`🤖 AI Agent gRPC microservice started on port ${url}`);
  console.log('📚 Chatbot service with LangChain.js and ChromaDB is ready!');
}

bootstrap().catch((error) => {
  console.error('Failed to start the microservice:', error);
  process.exit(1);
});
