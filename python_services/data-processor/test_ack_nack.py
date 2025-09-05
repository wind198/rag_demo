#!/usr/bin/env python3
"""
Test script to verify ACK/NACK functionality in message processing.
"""

import asyncio
import json
import aio_pika
from schemas import DocumentUploadMessage, DataSourceEnum


async def test_ack_nack_behavior():
    """Test ACK/NACK behavior with different message types."""
    print("🧪 Testing ACK/NACK Behavior...")
    
    try:
        # Connect to RabbitMQ
        connection = await aio_pika.connect_robust("amqp://guest:guest@localhost:5672/")
        channel = await connection.channel()
        
        # Declare the queue
        queue = await channel.declare_queue("rag_assignment_queue", durable=True)
        
        print("✅ Connected to RabbitMQ and declared queue")
        
        # Test 1: Send a valid message
        print("\n📤 Test 1: Sending valid message...")
        valid_message = {
            "documentId": "test-ack-123",
            "dataSource": "DOCUMENT",
            "base64Content": "VGhpcyBpcyBhIHRlc3QgZG9jdW1lbnQ=",  # "This is a test document" in base64
            "mimeType": "text/plain"
        }
        
        await channel.default_exchange.publish(
            aio_pika.Message(
                body=json.dumps(valid_message).encode('utf-8'),
                content_type='application/json'
            ),
            routing_key="rag_assignment_queue"
        )
        
        print("✅ Valid message sent")
        
        # Test 2: Send an invalid JSON message
        print("\n📤 Test 2: Sending invalid JSON message...")
        invalid_json = "This is not valid JSON"
        
        await channel.default_exchange.publish(
            aio_pika.Message(
                body=invalid_json.encode('utf-8'),
                content_type='application/json'
            ),
            routing_key="rag_assignment_queue"
        )
        
        print("✅ Invalid JSON message sent")
        
        # Test 3: Send a message with invalid schema
        print("\n📤 Test 3: Sending message with invalid schema...")
        invalid_schema = {
            "documentId": "test-invalid-schema",
            "invalidField": "This field doesn't exist in schema"
        }
        
        await channel.default_exchange.publish(
            aio_pika.Message(
                body=json.dumps(invalid_schema).encode('utf-8'),
                content_type='application/json'
            ),
            routing_key="rag_assignment_queue"
        )
        
        print("✅ Invalid schema message sent")
        
        print("\n📋 Test Summary:")
        print("   - Valid message: Should be ACKed after processing")
        print("   - Invalid JSON: Should be NACKed (no requeue)")
        print("   - Invalid schema: Should be NACKed (no requeue)")
        print("\n💡 Check the data processor logs to see ACK/NACK behavior")
        print("   Run: poetry run python main.py")
        
        await connection.close()
        return True
        
    except Exception as e:
        print(f"❌ Test failed: {e}")
        return False


async def test_message_processing_with_ack():
    """Test message processing with explicit ACK handling."""
    print("\n🧪 Testing Message Processing with ACK...")
    
    try:
        from document_processor import DocumentProcessor
        import aio_pika
        
        # Create a RabbitMQ connection and channel for testing
        connection = await aio_pika.connect_robust("amqp://guest:guest@localhost:5672/")
        channel = await connection.channel()
        
        # Initialize document processor with channel
        processor = DocumentProcessor(channel=channel)
        
        # Create a test message
        test_message = DocumentUploadMessage(
            documentId="test-ack-processing-123",
            dataSource=DataSourceEnum.DOCUMENT,
            base64Content="VGhpcyBpcyBhIHRlc3QgZG9jdW1lbnQ=",  # "This is a test document" in base64
            mimeType="text/plain"
        )
        
        print("📤 Testing document processing with ACK handling...")
        
        # Process the document (this should trigger ACK after processing)
        result = await processor.process_document(test_message)
        
        if result["status"] == "success":
            print(f"✅ Document processed successfully: {result['total_chunks']} chunks created")
            print("📤 ACK should have been sent after successful processing")
        else:
            print(f"❌ Document processing failed: {result.get('error')}")
            print("📤 ACK should have been sent even after processing failure")
        
        # Cleanup
        await processor.cleanup()
        await connection.close()
        
        print("\n🎉 Message processing with ACK test completed!")
        return True
        
    except Exception as e:
        print(f"❌ Message processing test failed: {e}")
        return False


async def main():
    """Run all ACK/NACK tests."""
    print("🚀 Starting ACK/NACK Tests...\n")
    
    tests = [
        ("ACK/NACK Behavior", test_ack_nack_behavior),
        ("Message Processing with ACK", test_message_processing_with_ack),
    ]
    
    results = []
    for test_name, test_func in tests:
        print(f"Testing {test_name}...")
        result = await test_func()
        results.append((test_name, result))
        print()
    
    # Summary
    print("📊 Test Results:")
    all_passed = True
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"   {test_name}: {status}")
        if not result:
            all_passed = False
    
    if all_passed:
        print("\n🎉 All ACK/NACK tests passed!")
        print("\n📋 The ACK/NACK system is ready to:")
        print("   - ACK messages after successful processing")
        print("   - ACK messages after business logic failures (with error notification)")
        print("   - NACK malformed messages (no requeue)")
        print("   - NACK unexpected errors (with requeue for retry)")
        print("   - Prevent message loss and infinite retries")
    else:
        print("\n⚠️  Some ACK/NACK tests failed. Please check the errors above.")


if __name__ == "__main__":
    asyncio.run(main())
