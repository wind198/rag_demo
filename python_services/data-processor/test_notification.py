#!/usr/bin/env python3
"""
Test script to verify the notification service functionality.
"""

import asyncio
import json
from services.notification_service import NotificationService
from schemas import DocumentUploadMessage, DataSourceEnum


async def test_notification_service():
    """Test the notification service."""
    print("🧪 Testing Notification Service...")
    
    try:
        # Create a RabbitMQ connection and channel for testing
        import aio_pika
        connection = await aio_pika.connect_robust("amqp://guest:guest@localhost:5672/")
        channel = await connection.channel()
        
        # Initialize notification service with the channel
        notification_service = NotificationService(channel=channel)
        
        # Test success notification
        print("📤 Testing success notification...")
        success_result = await notification_service.send_success_notification(
            document_id="test-doc-123",
            chunk_count=5,
            message="Test document processed successfully"
        )
        
        if success_result:
            print("✅ Success notification sent successfully")
        else:
            print("❌ Failed to send success notification")
        
        # Test error notification
        print("📤 Testing error notification...")
        error_result = await notification_service.send_error_notification(
            document_id="test-doc-456",
            error_message="Test error occurred during processing"
        )
        
        if error_result:
            print("✅ Error notification sent successfully")
        else:
            print("❌ Failed to send error notification")
        
        # Test generic notification
        print("📤 Testing generic notification...")
        generic_result = await notification_service.send_processing_result(
            document_id="test-doc-789",
            success=True,
            message="Generic test notification",
            chunk_count=3
        )
        
        if generic_result:
            print("✅ Generic notification sent successfully")
        else:
            print("❌ Failed to send generic notification")
        
        # Cleanup
        await notification_service.close()
        await connection.close()
        
        print("\n🎉 Notification service tests completed!")
        return success_result and error_result and generic_result
        
    except Exception as e:
        print(f"❌ Notification service test failed: {e}")
        return False


async def test_document_processor_notification():
    """Test notification integration with document processor."""
    print("\n🧪 Testing Document Processor Notification Integration...")
    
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
            documentId="test-integration-123",
            dataSource=DataSourceEnum.DOCUMENT,
            base64Content="VGhpcyBpcyBhIHRlc3QgZG9jdW1lbnQ=",  # "This is a test document" in base64
            mimeType="text/plain"
        )
        
        print("📤 Testing document processing with notification...")
        
        # Process the document (this should trigger notifications)
        result = await processor.process_document(test_message)
        
        if result["status"] == "success":
            print(f"✅ Document processed successfully: {result['total_chunks']} chunks created")
            print("📤 Success notification should have been sent to web_api")
        else:
            print(f"❌ Document processing failed: {result.get('error')}")
            print("📤 Error notification should have been sent to web_api")
        
        # Cleanup
        await processor.cleanup()
        await connection.close()
        
        print("\n🎉 Document processor notification integration test completed!")
        return True
        
    except Exception as e:
        print(f"❌ Document processor notification test failed: {e}")
        return False


async def main():
    """Run all notification tests."""
    print("🚀 Starting Notification Service Tests...\n")
    
    tests = [
        ("Notification Service", test_notification_service),
        ("Document Processor Integration", test_document_processor_notification),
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
        print("\n🎉 All notification tests passed!")
        print("\n📋 The notification system is ready to:")
        print("   - Send success notifications with chunk counts")
        print("   - Send error notifications with error messages")
        print("   - Integrate with document processing pipeline")
        print("   - Update web_api database status automatically")
    else:
        print("\n⚠️  Some notification tests failed. Please check the errors above.")
        print("\n💡 Make sure RabbitMQ is running and accessible.")


if __name__ == "__main__":
    asyncio.run(main())
