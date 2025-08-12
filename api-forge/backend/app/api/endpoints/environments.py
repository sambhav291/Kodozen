from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.db.schemas import Environment, EnvironmentCreate
from app.db.models import Environment as EnvironmentModel, Project as ProjectModel
from app.api.endpoints.projects import get_current_user

router = APIRouter()

@router.post("/", response_model=Environment)
def create_environment(
    environment: EnvironmentCreate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new environment for a project."""
    # Check if project belongs to user
    project = db.query(ProjectModel).filter(
        ProjectModel.id == environment.project_id,
        ProjectModel.owner_id == current_user.id
    ).first()
    
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    db_environment = EnvironmentModel(
        name=environment.name,
        description=environment.description,
        variables=environment.variables,
        project_id=environment.project_id
    )
    db.add(db_environment)
    db.commit()
    db.refresh(db_environment)
    
    return db_environment

@router.get("/project/{project_id}", response_model=List[Environment])
def read_environments_by_project(
    project_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all environments for a specific project."""
    # Check if project belongs to user
    project = db.query(ProjectModel).filter(
        ProjectModel.id == project_id,
        ProjectModel.owner_id == current_user.id
    ).first()
    
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    environments = db.query(EnvironmentModel).filter(
        EnvironmentModel.project_id == project_id
    ).all()
    
    return environments

@router.get("/{environment_id}", response_model=Environment)
def read_environment(
    environment_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific environment."""
    environment = db.query(EnvironmentModel).join(ProjectModel).filter(
        EnvironmentModel.id == environment_id,
        ProjectModel.owner_id == current_user.id
    ).first()
    
    if environment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Environment not found"
        )
    
    return environment

@router.delete("/{environment_id}")
def delete_environment(
    environment_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete an environment."""
    environment = db.query(EnvironmentModel).join(ProjectModel).filter(
        EnvironmentModel.id == environment_id,
        ProjectModel.owner_id == current_user.id
    ).first()
    
    if environment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Environment not found"
        )
    
    db.delete(environment)
    db.commit()
    
    return {"message": "Environment deleted successfully"}
