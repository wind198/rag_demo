"""
Notification service for sending processing results back to web_api via RabbitMQ.
"""

import json
from typing import Dict, Any, Optional
import aio_pika
from aio_pika.abc import AbstractConnection, AbstractChannel
from logging_config import get_logger

logger = get_logger(__name__)


class NotificationService:
    """Service for sending notifications to web_api via RabbitMQ."""

    def __init__(self, channel: AbstractChannel):
        self.channel = channel
        self.logger = get_logger(self.__class__.__name__)

        # Queue and routing key for sending results back to web_api
        self.queue_name = "rag_assignment_queue_result"  # Same queue as web_api

    async def send_processing_result(
        self,
        document_id: str,
        success: bool,
        message: Optional[str] = None,
        chunk_count: Optional[int] = None,
        metadata: Optional[Dict[str, Any]] = None,
    ) -> bool:
        """
        Send processing result notification to web_api.

        Args:
            document_id: ID of the processed document
            success: Whether processing was successful
            message: Optional message about the processing result
            chunk_count: Number of chunks created (for successful processing)
            metadata: Optional metadata to be stored in the database

        Returns:
            True if notification was sent successfully, False otherwise
        """
        if not self.channel:
            self.logger.error("Notification service not initialized with channel")
            return False

        try:
            # Create the notification payload matching ProcessDataSourceResponse
            payload = {
                "pattern": "datasource.processing.result",
                "data": {
                    "success": success,
                    "documentId": document_id,
                    "message": message,
                    "chunkCount": chunk_count,
                    "metadata": metadata,
                },
            }

            # Remove None values to keep payload clean
            payload = {k: v for k, v in payload.items() if v is not None}

            # Send the message to the specific queue using default exchange
            # With default exchange, routing key should be the queue name
            await self.channel.default_exchange.publish(
                aio_pika.Message(
                    body=json.dumps(payload).encode("utf-8"),
                    content_type="application/json",
                ),
                routing_key=self.queue_name,  # Queue name as routing key for default exchange
            )

            self.logger.info(
                "Processing result notification sent",
                document_id=document_id,
                success=success,
                chunk_count=chunk_count,
                queue=self.queue_name,
            )
            return True

        except Exception as e:
            self.logger.error(
                "Failed to send processing result notification",
                document_id=document_id,
                error=str(e),
            )
            return False

    async def send_success_notification(
        self,
        document_id: str,
        chunk_count: int,
        message: str = "Document processed successfully",
        metadata: Optional[Dict[str, Any]] = None,
    ) -> bool:
        """Send success notification."""
        return await self.send_processing_result(
            document_id=document_id,
            success=True,
            message=message,
            chunk_count=chunk_count,
            metadata=metadata,
        )

    async def send_error_notification(
        self, document_id: str, error_message: str
    ) -> bool:
        """Send error notification."""
        return await self.send_processing_result(
            document_id=document_id, success=False, message=error_message
        )

    async def close(self):
        """Close notification service (channel is managed by main.py)."""
        self.logger.info("Notification service closed")
