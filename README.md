# RAG Assignment - Intelligent Document Q&A System

A comprehensive Retrieval-Augmented Generation (RAG) system built with modern microservices architecture, enabling intelligent document processing and AI-powered question answering.

## 🎥 Demo

Watch the system in action: [Demo Video](./demo.mov)

## 🚀 Quick Start

```bash
# Clone and setup
git clone <repository-url>
cd rag_assignment
pnpm install

# Configure environment
cp .env.example .env
# Add your Google AI Studio API key to .env

# Start all services
pnpm start
```

**Access Points:**

- Frontend: http://localhost:3000
- API Docs: http://localhost:8080/api-docs

## 📚 Documentation

- **[Development Setup](./README-DEVELOPMENT.md)** - Complete setup instructions, prerequisites, and development workflow
- **[System Architecture](./README-ARCHITECTURE.md)** - Detailed architecture, components, and data flow
- **[Agent Service](./apps/agent/README.md)** - AI service documentation and API reference

## 🏗️ Architecture Overview

Microservices-based RAG system with:

- **Frontend**: Next.js React app for document upload and chat
- **Web API**: NestJS REST API gateway
- **Agent Service**: gRPC microservice for AI-powered Q&A
- **Data Processor**: Python service for document processing
- **Storage**: PostgreSQL + ChromaDB + RabbitMQ

For detailed architecture, see [README-ARCHITECTURE.md](./README-ARCHITECTURE.md)

## 🛠️ Development

For complete development setup, commands, and workflow, see [README-DEVELOPMENT.md](./README-DEVELOPMENT.md)

## 🔧 Services

- **Frontend**: React 19 + Next.js 15 + TypeScript
- **Web API**: NestJS + Prisma + PostgreSQL
- **Agent**: gRPC + LangChain.js + ChromaDB
- **Data Processor**: Python + asyncio + RabbitMQ

For detailed service documentation, see [apps/agent/README.md](./apps/agent/README.md)

## ⚙️ Configuration

Create `.env` file with:

```env
GEMINI_API_KEY=your_google_ai_studio_api_key_here
DATABASE_URL="postgresql://username:password@localhost:5432/rag_assignment"
```

## 🚀 Deployment

```bash
# Docker Compose
docker-compose -f infra/docker/docker-compose.yml up -d
```

## 🧪 Testing

```bash
pnpm test                # All tests
pnpm test:web_api        # Backend tests
cd apps/frontend && npm test  # Frontend tests
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

MIT License

## 🆘 Support

- Check the [Development Guide](./README-DEVELOPMENT.md)
- Review the [Architecture Documentation](./README-ARCHITECTURE.md)
- Examine service-specific README files

---

**Built with ❤️ using modern web technologies and AI/ML frameworks**
