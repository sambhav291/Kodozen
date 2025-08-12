from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

# User schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Token schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Project schemas
class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None

class ProjectCreate(ProjectBase):
    code_content: Optional[str] = ""

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    code_content: Optional[str] = None

class Project(ProjectBase):
    id: int
    code_content: str
    owner_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Environment schemas
class EnvironmentBase(BaseModel):
    name: str
    description: Optional[str] = None
    variables: Optional[str] = None  # JSON string

class EnvironmentCreate(EnvironmentBase):
    project_id: int

class Environment(EnvironmentBase):
    id: int
    project_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# AI Test Generation schemas
class TestGenerationRequest(BaseModel):
    code: str
    endpoint_method: str
    endpoint_path: str
    parameters: Optional[dict] = None

class TestGenerationResponse(BaseModel):
    generated_tests: str
    status: str
    message: Optional[str] = None
