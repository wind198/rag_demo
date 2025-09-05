# RAG Assignment - Development Setup

This document provides step-by-step instructions for setting up the development environment for the RAG (Retrieval-Augmented Generation) assignment project.

## Prerequisites

- **Node.js**: Version 22.x (required for frontend development)
- **Docker & Docker Compose**: For running backend services
- **Python**: 3.12+ (for data processor service)
- **pnpm**: Package manager for Node.js dependencies

## Project Structure

```
rag_assignment/
├── apps/
│   ├── frontend/          # Next.js React frontend
│   ├── web_api/          # NestJS REST API
│   └── agent/            # NestJS gRPC microservice
├── python_services/
│   └── data-processor/   # Python document processing service
├── infra/docker/         # Docker configurations
└── prisma/              # Database schema and migrations
```

## Environment Setup

### 1. Clone and Setup Environment

```bash
# Clone the repository
git clone <repository-url>
cd rag_assignment

# Copy environment file
cp .env.example .env
```

### 2. Configure Environment Variables

Edit `.env` file with your configuration:

```bash
replace GEMINI_API_KEY with your Google AI Studio API key
```

**Important**:

- Get your OpenAI API key from [Google AI Studio](https://aistudio.google.com/)

### 3. Install Dependencies

```bash
# Install Node.js dependencies (root project)
pnpm install

# Install frontend dependencies
cd apps/frontend
npm install
cd ../..
```

## Development Workflow

### Backend Services (Docker)

Start all backend services using Docker Compose:

```bash
# Start all backend services
docker-compose -f infra/docker/docker-compose.yml up -d

# View logs
docker-compose -f infra/docker/docker-compose.yml logs -f

# Stop services
docker-compose -f infra/docker/docker-compose.yml down
```

This will start:

- **PostgreSQL**: Database (port 5432)
- **ChromaDB**: Vector database (port 8000)
- **RabbitMQ**: Message queue (ports 5672, 15672)
- **Web API**: NestJS REST API (port 8080)
- **Agent**: gRPC microservice (port 50051)
- **Data Processor**: Python document processing service

### Frontend Development

Run the frontend in development mode:

```bash
# From project root
cd apps/frontend

# Start development server (requires Node.js 22)
npm run dev

# Or from project root using pnpm script
pnpm start:frontend:dev
```

The frontend will be available at `http://localhost:3000`

### Database Setup

```bash
# Generate Prisma client
pnpm prisma:generate

# Run database migrations
pnpm prisma:migrate

# (Optional) Open Prisma Studio
pnpm prisma:studio
```

## Development Scripts

### Root Project Scripts

```bash
# Start all services (backend + frontend)
pnpm start

# Individual services
pnpm start:web_api:dev    # Web API only
pnpm start:agent:dev      # Agent service only
pnpm start:frontend:dev   # Frontend only

# Build services
pnpm build:web_api        # Build Web API
pnpm build:agent          # Build Agent
pnpm build:frontend       # Build Frontend

# Database operations
pnpm prisma:generate      # Generate Prisma client
pnpm prisma:migrate       # Run migrations
pnpm prisma:reset         # Reset database
pnpm prisma:studio        # Open Prisma Studio

# Code quality
pnpm lint                 # Run ESLint
pnpm format              # Format code with Prettier
pnpm type-check          # TypeScript type checking

# Testing
pnpm test:web_api        # Run Web API tests
pnpm test:web_api:e2e    # Run E2E tests
```

### Frontend Scripts

```bash
cd apps/frontend

npm run dev              # Development server
npm run build            # Production build
npm run start            # Start production server
npm run lint             # Run ESLint
npm run test             # Run tests
npm run test:watch       # Run tests in watch mode
```

## Service URLs

When running in development:

- **Frontend**: http://localhost:3000
- **Web API**: http://localhost:8080
- **API Documentation**: http://localhost:3000/api-docs
- **ChromaDB**: http://localhost:8000
- **RabbitMQ Management**: http://localhost:15672 (guest/guest)
- **Prisma Studio**: http://localhost:5555 (when running `pnpm prisma:studio`)

## Troubleshooting

### Common Issues

1. **Node.js Version**: Ensure you're using Node.js 22.x

   ```bash
   node --version  # Should show v22.x.x
   ```

2. **Port Conflicts**: If ports are already in use, modify the port mappings in `docker-compose.yml`

3. **Database Connection**: Ensure PostgreSQL container is running and accessible

4. **API Key Issues**: Verify your OpenAI API key is correctly set in `.env`

5. **Docker Issues**:
   ```bash
   # Reset Docker containers
   docker-compose -f infra/docker/docker-compose.yml down -v
   docker-compose -f infra/docker/docker-compose.yml up -d
   ```

### Logs and Debugging

```bash
# View all service logs
docker-compose -f infra/docker/docker-compose.yml logs

# View specific service logs
docker-compose -f infra/docker/docker-compose.yml logs web-api
docker-compose -f infra/docker/docker-compose.yml logs agent
docker-compose -f infra/docker/docker-compose.yml logs data-processor

# Follow logs in real-time
docker-compose -f infra/docker/docker-compose.yml logs -f
```

## Development Tips

1. **Hot Reload**: Both frontend and backend services support hot reload during development
2. **API Testing**: Use the Swagger UI at `/api-docs` to test API endpoints
3. **Database Changes**: Use Prisma migrations for schema changes
4. **Environment Variables**: Always update `.env.example` when adding new environment variables
5. **Code Quality**: Run `pnpm lint` and `pnpm format` before committing

## Next Steps

1. Set up your `.env` file with the required API keys
2. Start the backend services with Docker Compose
3. Run the frontend development server
4. Access the application at http://localhost:3001
5. Check the API documentation at http://localhost:3000/api-docs
