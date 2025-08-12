from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.dependencies import get_current_user
from app.schemas.user import User
from app.services.ai_test_generator import ai_test_generator
from pydantic import BaseModel
from typing import Optional, Dict, Any, List

router = APIRouter()

class TestGenerationRequest(BaseModel):
    code: str
    endpoint_info: Dict[str, Any]

class TestGenerationResponse(BaseModel):
    generated_tests: str
    success: bool
    message: Optional[str] = None

@router.post("/generate-tests", response_model=TestGenerationResponse)
async def generate_tests(
    request: TestGenerationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generate test cases for the provided code using AI.
    
    Requires authentication. The endpoint will use DeepSeek R1 via OpenRouter
    to generate comprehensive test cases for the provided FastAPI endpoint code.
    """
    try:
        # Validate the request
        if not request.code.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Code cannot be empty"
            )
        
        # Generate tests using AI
        generated_tests = await ai_test_generator.generate_tests(
            code=request.code,
            endpoint_info=request.endpoint_info
        )
        
        return TestGenerationResponse(
            generated_tests=generated_tests,
            success=True,
            message="Tests generated successfully"
        )
        
    except Exception as e:
        # Log the error (in production, use proper logging)
        print(f"Error generating tests: {str(e)}")
        
        # Return fallback response
        fallback_tests = ai_test_generator._generate_fallback_tests(request.endpoint_info)
        
        return TestGenerationResponse(
            generated_tests=fallback_tests,
            success=False,
            message=f"AI generation failed, returning fallback tests: {str(e)}"
        )

@router.get("/ai-status")
async def get_ai_status(current_user: User = Depends(get_current_user)):
    """
    Check the status of AI services.
    """
    from app.core.config import settings
    
    return {
        "openrouter_configured": bool(settings.OPENROUTER_API_KEY),
        "openai_configured": bool(settings.OPENAI_API_KEY),
        "gemini_configured": bool(settings.GEMINI_API_KEY),
        "active_service": "DeepSeek R1 via OpenRouter" if settings.OPENROUTER_API_KEY else "Fallback",
        "model": "deepseek/deepseek-r1" if settings.OPENROUTER_API_KEY else None
    }
