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
COPY apps/agent ./apps/agent
# COPY apps/web_api ./apps/web_api
COPY share ./share
COPY scripts ./scripts
COPY proto ./proto
COPY prisma ./prisma

# Generate Prisma client (needed for web_api build dependencies)
RUN npm run prisma:generate

# Generate proto files
RUN npm run proto:generate

# Build the agent service
RUN npm run build:agent

FROM node:22-bullseye-slim as prod
WORKDIR /app

# Copy built application and dependencies
COPY --from=base /app/dist ./dist
COPY --from=base /app/generated ./generated
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/package*.json ./
COPY --from=base /app/proto ./proto
COPY --from=base /app/nest-cli.json ./

USER node
EXPOSE 50051

# For development - just keep container running to see logs
# CMD ["tail", "-f", "/dev/null"]

# For production, uncomment the line below and comment the line above
ENTRYPOINT ["node", "dist/apps/agent/main"]
