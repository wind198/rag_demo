#!/usr/bin/env python3
"""
Setup script for the data processor.
Installs dependencies and downloads required models.
"""

import subprocess
import sys
import os


def run_command(command, description):
    """Run a command and handle errors."""
    print(f"🔄 {description}...")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {description} completed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed:")
        print(f"   Command: {command}")
        print(f"   Error: {e.stderr}")
        return False


def main():
    """Main setup function."""
    print("🚀 Setting up Data Processor...")
    
    # Check if Poetry is available
    if not run_command("poetry --version", "Checking Poetry installation"):
        print("❌ Poetry is not installed or not in PATH.")
        print("   Please install Poetry first: https://python-poetry.org/docs/#installation")
        return
    
    # Install dependencies using Poetry
    if not run_command("poetry install", "Installing dependencies with Poetry"):
        print("❌ Failed to install dependencies. Please check the error above.")
        return
    
    # Download spaCy model
    print("🔄 Downloading spaCy English model...")
    try:
        # Use Poetry to run the spacy command
        if run_command("poetry run python -m spacy download en_core_web_sm", "Downloading spaCy model"):
            print("✅ spaCy model downloaded successfully")
        else:
            print("❌ Failed to download spaCy model")
            print("   You can download it manually with: poetry run python -m spacy download en_core_web_sm")
    except Exception as e:
        print(f"❌ Failed to download spaCy model: {e}")
    
    print("\n🎉 Setup completed!")
    print("\n📋 Next steps:")
    print("   1. Make sure ChromaDB is running (default: localhost:8000)")
    print("   2. Make sure RabbitMQ is running (default: localhost:5672)")
    print("   3. Run the data processor: poetry run python main.py")
    print("\n🔧 Environment variables you can set:")
    print("   - RABBITMQ_URL: RabbitMQ connection URL")
    print("   - CHROMA_HOST: ChromaDB host (default: localhost)")
    print("   - CHROMA_PORT: ChromaDB port (default: 8000)")


if __name__ == "__main__":
    main()
