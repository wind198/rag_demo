from pydantic import BaseModel, validator
from typing import Optional
import uuid
from enum import Enum


def validate_uuid_format(v: str) -> str:
    """Validate that a string is a valid UUID format."""
    try:
        uuid.UUID(v)
        return v
    except (ValueError, TypeError):
        raise ValueError(f"Invalid UUID format: {v}")


class DataSourceEnum(Enum):
    DOCUMENT = "DOCUMENT"
    LINK = "LINK"

class DocumentUploadMessage(BaseModel):
    """Schema for document upload messages from RabbitMQ."""
    documentId: str
    base64Content: Optional[str] = None
    url: Optional[str] = None
    dataSource: DataSourceEnum
    mimeType: Optional[str] = "application/pdf"

class LoginRequest(BaseModel):
    username: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user_id: str
    username: str
    
    @validator('user_id')
    def validate_user_id(cls, v):
        return validate_uuid_format(v)


class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    created_at: str
    
    @validator('id')
    def validate_id(cls, v):
        return validate_uuid_format(v)


class TokenData(BaseModel):
    user_id: Optional[str] = None
    
    @validator('user_id')
    def validate_user_id(cls, v):
        if v is not None:
            return validate_uuid_format(v)
        return v


class SessionCreateRequest(BaseModel):
    participant_ids: list[str]
    
    @validator('participant_ids', each_item=True)
    def validate_participant_ids(cls, v):
        return validate_uuid_format(v)


class SessionResponse(BaseModel):
    id: str
    created_at: str
    total_messages: int
    total_words: int
    questions_asked: int
    avg_message_length: float
    participants: list[dict]
    
    @validator('id')
    def validate_id(cls, v):
        return validate_uuid_format(v)


class ParticipantResponse(BaseModel):
    id: str
    username: str
    
    @validator('id')
    def validate_id(cls, v):
        return validate_uuid_format(v)


class MessageResponse(BaseModel):
    id: str
    content: str
    user_id: str
    created_at: str
    analytics: Optional[dict] = None
    
    @validator('id')
    def validate_id(cls, v):
        return validate_uuid_format(v)
    
    @validator('user_id')
    def validate_user_id(cls, v):
        return validate_uuid_format(v)
