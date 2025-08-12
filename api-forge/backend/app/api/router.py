from fastapi import APIRouter
from app.api.endpoints import auth, projects, environments, ai

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(projects.router, prefix="/projects", tags=["projects"])
api_router.include_router(environments.router, prefix="/environments", tags=["environments"])
api_router.include_router(ai.router, prefix="/ai", tags=["ai"])
