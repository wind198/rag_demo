#!/usr/bin/env python3
"""
Simple test script to verify the RabbitMQ consumer functionality
"""

import asyncio
import json
import aio_pika
from schemas import DocumentUploadMessage, DataSourceEnum


async def test_rabbitmq_connection():
    """Test basic RabbitMQ connection and queue declaration."""
    try:
        # Connect to RabbitMQ
        connection = await aio_pika.connect_robust(
            "amqp://guest:guest@localhost:5672/"
        )
        channel = await connection.channel()
        
        # Declare the queue
        queue = await channel.declare_queue("rag_assignment_queue", durable=True)
        print(f"✅ Successfully connected to RabbitMQ and declared queue: {queue.name}")
        
        # Close connection
        await connection.close()
        print("✅ Connection closed successfully")
        
        return True
        
    except Exception as e:
        print(f"❌ Failed to connect to RabbitMQ: {e}")
        return False


async def test_message_schema():
    """Test the DocumentUploadMessage schema validation."""
    try:
        # Test valid document message
        test_document_message = {
            "documentId": "doc_test_123",
            "dataSource": DataSourceEnum.DOCUMENT,
            "base64Content": "VGhpcyBpcyBhIHRlc3QgZG9jdW1lbnQ=",  # "This is a test document" in base64
            "mimeType": "text/plain"
        }
        
        doc_message = DocumentUploadMessage(**test_document_message)
        print(f"✅ Document schema validation successful for document: {doc_message.documentId}")
        
        # Test valid URL message
        test_url_message = {
            "documentId": "url_test_456",
            "dataSource": DataSourceEnum.LINK,
            "url": "https://example.com"
        }
        
        url_message = DocumentUploadMessage(**test_url_message)
        print(f"✅ URL schema validation successful for document: {url_message.documentId}")
        
        return True
        
    except Exception as e:
        print(f"❌ Schema validation failed: {e}")
        return False


async def main():
    """Run all tests."""
    print("🧪 Testing Data Processor Components...\n")
    
    # Test RabbitMQ connection
    print("1. Testing RabbitMQ connection...")
    rabbitmq_ok = await test_rabbitmq_connection()
    print()
    
    # Test schema validation
    print("2. Testing message schema validation...")
    schema_ok = await test_message_schema()
    print()
    
    # Summary
    print("📊 Test Results:")
    print(f"   RabbitMQ Connection: {'✅ PASS' if rabbitmq_ok else '❌ FAIL'}")
    print(f"   Schema Validation: {'✅ PASS' if schema_ok else '❌ FAIL'}")
    
    if rabbitmq_ok and schema_ok:
        print("\n🎉 All tests passed! The data processor is ready to run.")
        print("   Run: python3 main.py")
    else:
        print("\n⚠️  Some tests failed. Please check the errors above.")


if __name__ == "__main__":
    asyncio.run(main())
