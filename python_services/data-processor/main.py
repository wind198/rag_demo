#!/usr/bin/env python3
"""
Simple RabbitMQ Consumer for Data Processing
Listens on 'data_processing_queue' and prints received messages to console
"""

import asyncio
import json
import os
import signal
import sys
from typing import Optional
import aio_pika
from aio_pika.abc import AbstractConnection, AbstractChannel, AbstractQueue

# Import existing logging configuration and schemas
from logging_config import configure_logging, get_logger
from schemas import DocumentUploadMessage  # type: ignore
from document_processor import DocumentProcessor
from services.notification_service import NotificationService

# Configure logging
configure_logging()
logger = get_logger(__name__)


class DataProcessor:
    def __init__(self):
        self.rabbitmq_url = os.getenv(
            "RABBITMQ_URL", "amqp://guest:guest@localhost:5672/"
        )
        self.connection: Optional[AbstractConnection] = None
        self.channel: Optional[AbstractChannel] = None
        self.queue: Optional[AbstractQueue] = None
        self.running = False

        # Initialize document processor (channel will be set after connection)
        self.document_processor = DocumentProcessor()

    async def connect(self):
        """Connect to RabbitMQ and set up the consumer."""
        try:
            logger.info("Connecting to RabbitMQ", url=self.rabbitmq_url)

            self.connection = await aio_pika.connect_robust(self.rabbitmq_url)
            self.channel = await self.connection.channel()

            # Declare the queue
            self.queue = await self.channel.declare_queue(
                "rag_assignment_queue", durable=True
            )

            # Set QoS
            await self.channel.set_qos(prefetch_count=1)

            # Update document processor with the channel for notifications
            self.document_processor.notification_service = NotificationService(
                channel=self.channel
            )

            logger.info("Connected to RabbitMQ and set up data_processing_queue")

        except Exception as e:
            logger.error("Failed to connect to RabbitMQ", error=str(e))
            raise

    async def process_message(self, message: aio_pika.IncomingMessage):
        """Process received message using the document processor with automatic ACK/NACK handling."""
        async with message.process():  # auto ack/nack based on success/failure
            # Parse the message body
            body = message.body.decode("utf-8")
            data = json.loads(body)

            logger.info(
                "Received message", routing_key=message.routing_key, message_data=data
            )

            # Validate with our schema
            doc_message = DocumentUploadMessage(**data["data"])
            logger.info(
                "Message validated successfully",
                document_id=doc_message.documentId,
                data_source=doc_message.dataSource.value,
            )

            # Process the document
            result = await self.document_processor.process_document(doc_message)

            if result["status"] == "success":
                logger.info(
                    "Document processed successfully",
                    document_id=result["document_id"],
                    total_chunks=result["total_chunks"],
                )
                print(
                    f"✅ Successfully processed document {result['document_id']} into {result['total_chunks']} chunks"
                )

            else:
                logger.error(
                    "Document processing failed",
                    document_id=result["document_id"],
                    error=result.get("error"),
                )
                print(
                    f"❌ Failed to process document {result['document_id']}: {result.get('error')}"
                )

                # For business logic failures, we still want to ack the message
                # to prevent infinite retries. Since we're inside the context manager,
                # we won't raise an exception, which means the message will be acked
                # This is the desired behavior for business logic failures

    async def start_consuming(self):
        """Start consuming messages from the queue."""
        if not self.queue:
            raise ValueError("Queue is not initialized")
        try:
            logger.info("Starting to consume messages from data_processing_queue")

            # Start consuming messages
            # Fix: Ensure the callback signature matches AbstractIncomingMessage, not IncomingMessage
            async def _process_abstract_message(
                message: aio_pika.abc.AbstractIncomingMessage,
            ):
                logger.info("Processing message", message=message)
                # Cast to IncomingMessage for type safety if needed
                if isinstance(message, aio_pika.IncomingMessage):
                    await self.process_message(message)
                else:
                    logger.error(
                        "Received message is not of type IncomingMessage",
                        type=str(type(message)),
                    )

            await self.queue.consume(_process_abstract_message, no_ack=False)

            logger.info("Consumer started successfully")
            while self.running:
                await asyncio.sleep(1)

        except Exception as e:
            logger.error("Error in consumer", error=str(e))
            raise

    async def stop(self):
        """Stop the consumer and close connections."""
        self.running = False
        logger.info("Stopping data processor...")

        # Cleanup document processor
        await self.document_processor.cleanup()

        if self.connection and not self.connection.closed:
            await self.connection.close()
            logger.info("RabbitMQ connection closed")


async def main():
    """Main function to run the data processor."""
    processor = DataProcessor()
    processor.running = True

    try:
        # Connect to RabbitMQ
        await processor.document_processor.chroma_service.initialize()
        await processor.connect()

        # Start consuming messages
        await processor.start_consuming()

    except KeyboardInterrupt:
        logger.info("Received interrupt signal")
    except Exception as e:
        logger.error("Unexpected error", error=str(e))
    finally:
        await processor.stop()
        logger.info("Data processor stopped")


def signal_handler(signum, frame):
    """Handle shutdown signals."""
    logger.info(f"Received signal {signum}, shutting down...")
    sys.exit(0)


if __name__ == "__main__":
    # Set up signal handlers for graceful shutdown
    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)

    print("🚀 Starting Data Processor...")
    print("📡 Connecting to RabbitMQ...")
    print("👂 Listening on 'data_processing_queue'...")
    print("💡 Messages will be printed to console")
    print("⏹️  Press Ctrl+C to stop\n")

    # Run the main async function
    asyncio.run(main())
