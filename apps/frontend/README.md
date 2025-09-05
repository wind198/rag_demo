# Frontend Application

This is a Next.js frontend application for the RAG (Retrieval-Augmented Generation) system.

## Features

- Document upload (.txt and .pdf files)
- AI-powered document querying
- Modern React with TypeScript
- TanStack Query for server state management
- Axios for HTTP requests
- Zustand for client state management

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **State Management**:
  - TanStack Query (React Query) for server state
  - Zustand for client state
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS
- **Testing**: Jest with React Testing Library

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set up environment variables:

   ```bash
   cp .env.example .env.local
   ```

   Update the `.env.local` file with your configuration:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3000
   ```

3. Run the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                 # Next.js App Router
│   ├── layout.tsx      # Root layout with providers
│   ├── page.tsx        # Main page
│   └── providers.tsx   # TanStack Query provider
├── components/          # React components
│   ├── FileUploader.tsx
│   └── QuestionForm.tsx
├── hooks/               # Custom React hooks
│   ├── useDocumentQuery.ts
│   └── useFileUpload.ts
├── services/            # API services
│   └── api.ts          # Axios-based API client
└── store/               # Zustand stores
    └── documentStore.ts
```

## Hooks

### useFileUpload

- Uses TanStack Query's `useMutation` for file uploads
- Handles file validation (type and size)
- Manages upload state and error handling

### useDocumentQuery

- Uses TanStack Query's `useMutation` for document queries
- Manages query state and results
- Integrates with document store

## API Service

The `ApiService` class uses Axios for HTTP requests with:

- Centralized configuration
- Request/response interceptors
- Error handling
- TypeScript support

## State Management

- **TanStack Query**: Handles server state (API calls, caching, synchronization)
- **Zustand**: Manages client state (document upload status, UI state)

## Development

- **Build**: `npm run build`
- **Lint**: `npm run lint`
- **Test**: `npm run test`
- **Test Watch**: `npm run test:watch`

## Environment Variables

- `NEXT_PUBLIC_API_URL`: Backend API URL (default: http://localhost:3000)
