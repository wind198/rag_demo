#!/usr/bin/env python3
"""
Test script to verify the document processor setup.
"""

import asyncio
import sys
from schemas import DocumentUploadMessage, DataSourceEnum


async def test_imports():
    """Test that all modules can be imported."""
    try:
        from handlers.url_handler import URLHandler
        from handlers.file_handler import FileHandler
        from services.text_chunker import TextChunker
        from services.chroma_service import ChromaService
        from services.notification_service import NotificationService
        from document_processor import DocumentProcessor
        print("✅ All modules imported successfully")
        return True
    except ImportError as e:
        print(f"❌ Import failed: {e}")
        return False


async def test_handlers():
    """Test handler instantiation and basic functionality."""
    try:
        from handlers.url_handler import URLHandler
        from handlers.file_handler import FileHandler
        
        url_handler = URLHandler()
        file_handler = FileHandler()
        
        # Test message creation
        url_message = DocumentUploadMessage(
            documentId="test-123",
            dataSource=DataSourceEnum.LINK,
            url="https://example.com"
        )
        
        file_message = DocumentUploadMessage(
            documentId="test-456",
            dataSource=DataSourceEnum.DOCUMENT,
            base64Content="dGVzdCBjb250ZW50",  # "test content" in base64
            mimeType="text/plain"
        )
        
        # Test can_handle methods
        url_can_handle = await url_handler.can_handle(url_message)
        file_can_handle = await file_handler.can_handle(file_message)
        
        if url_can_handle and file_can_handle:
            print("✅ Handlers can identify their respective message types")
            return True
        else:
            print("❌ Handler identification failed")
            return False
            
    except Exception as e:
        print(f"❌ Handler test failed: {e}")
        return False


async def test_text_chunker():
    """Test text chunker functionality."""
    try:
        from services.text_chunker import TextChunker
        
        chunker = TextChunker()
        test_text = "This is a test sentence. This is another sentence. And here is a third sentence for testing purposes."
        
        chunks = await chunker.chunk_text(test_text, max_chunk_size=50, overlap=10)
        
        if chunks and len(chunks) > 0:
            print(f"✅ Text chunker working - created {len(chunks)} chunks")
            return True
        else:
            print("❌ Text chunker failed to create chunks")
            return False
            
    except Exception as e:
        print(f"❌ Text chunker test failed: {e}")
        return False


async def main():
    """Run all tests."""
    print("🧪 Testing Document Processor Setup...\n")
    
    tests = [
        ("Module Imports", test_imports),
        ("Handler Functionality", test_handlers),
        ("Text Chunker", test_text_chunker),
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
        print("\n🎉 All tests passed! The document processor is ready.")
        print("\n📋 Next steps:")
        print("   1. Install dependencies: poetry install")
        print("   2. Download spaCy model: poetry run python -m spacy download en_core_web_sm")
        print("   3. Start ChromaDB server")
        print("   4. Run the processor: poetry run python main.py")
    else:
        print("\n⚠️  Some tests failed. Please check the errors above.")
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
