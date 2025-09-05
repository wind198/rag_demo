FROM node:22-bullseye-slim as base
WORKDIR /app

# Install system dependencies including protoc
RUN apt-get update && apt-get install -y \
    protobuf-compiler \
    && rm -rf /var/lib/apt/lists/*

# Install dependencies
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Copy other necessary files
COPY tsconfig*.json ./
COPY nest-cli.json ./
COPY prisma ./prisma
COPY apps/web_api ./apps/web_api
COPY apps/agent ./apps/agent
COPY share ./share
COPY public ./public
COPY scripts ./scripts
COPY proto ./proto

# Generate Prisma client first
RUN npm run prisma:generate

# Generate proto files
RUN npm run proto:generate

# Build the web-api service
RUN npm run build:web_api

# Deploy database migrations (will be run at container startup)
# RUN npm run prisma:deploy

FROM node:22-bullseye-slim as prod
WORKDIR /app

# Copy built application and dependencies
COPY --from=base /app/dist ./dist
COPY --from=base /app/generated ./generated
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/prisma ./prisma
COPY --from=base /app/public ./public
COPY --from=base /app/package*.json ./
COPY --from=base /app/proto ./proto
COPY --from=base /app/nest-cli.json ./

USER node
EXPOSE 3000

# For development - just keep container running to see logs
# CMD ["tail", "-f", "/dev/null"]

# For production, uncomment the line below and comment the line above
ENTRYPOINT ["sh", "-c", "npm run prisma:deploy && node dist/apps/web_api/main"]
