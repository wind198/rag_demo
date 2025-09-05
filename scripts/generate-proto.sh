#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the project root
if [ ! -f "package.json" ]; then
    print_error "This script must be run from the project root directory"
    exit 1
fi

# Check if required tools are installed
print_status "Checking dependencies..."

# Check for protoc (Protocol Buffers compiler)
if ! command -v protoc &> /dev/null; then
    print_error "protoc is not installed. Please install Protocol Buffers compiler."
    print_status "On macOS: brew install protobuf"
    print_status "On Ubuntu: sudo apt-get install protobuf-compiler"
    exit 1
fi

# Check for local node_modules tools
if [ ! -f "node_modules/.bin/grpc_tools_node_protoc" ]; then
    print_error "grpc_tools_node_protoc not found in node_modules."
    print_status "Installing grpc-tools..."
    npm install --save-dev grpc-tools
fi

if [ ! -f "node_modules/.bin/protoc-gen-ts" ]; then
    print_error "protoc-gen-ts not found in node_modules."
    print_status "Installing grpc_tools_node_protoc_ts..."
    npm install --save-dev grpc_tools_node_protoc_ts
fi

# Check if proto directory exists
if [ ! -d "proto" ]; then
    print_error "proto directory not found"
    exit 1
fi

# Create generated directory if it doesn't exist
print_status "Creating generated directory structure..."
mkdir -p generated/proto

# Clean existing generated files
print_status "Cleaning existing generated proto files..."
rm -rf generated/proto/*

# Find all proto files
PROTO_FILES=$(find proto -name "*.proto" -type f)

if [ -z "$PROTO_FILES" ]; then
    print_warning "No .proto files found in proto directory"
    exit 0
fi

print_status "Found proto files:"
echo "$PROTO_FILES" | sed 's/^/  - /'

# Generate TypeScript files using proto-loader-gen-types (Apple Silicon compatible)
print_status "Generating TypeScript files from proto definitions..."

# Check if we're on Apple Silicon and grpc-tools might have issues
ARCH=$(uname -m)
if [[ "$ARCH" == "arm64" ]]; then
    print_warning "Detected Apple Silicon (arm64). Using proto-loader-gen-types for compatibility."
fi

# Generate TypeScript files using proto-loader-gen-types
./node_modules/.bin/proto-loader-gen-types \
    --grpcLib=@grpc/grpc-js \
    --outDir=generated/proto \
    --includeDirs=proto \
    -- $(echo "$PROTO_FILES" | sed 's|proto/||g')

if [ $? -eq 0 ]; then
    print_success "Generated TypeScript files from proto definitions"
else
    print_error "Failed to generate TypeScript files from proto definitions"
    exit 1
fi


# List generated files
print_status "Generated files:"
find generated/proto -type f -name "*.ts" -o -name "*.js" | sort | sed 's/^/  - /'

print_success "Proto generation completed successfully!"
print_status "Generated files are available in: generated/proto/"
