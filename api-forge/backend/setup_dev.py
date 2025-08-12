#!/usr/bin/env python3
"""
Development setup script for Kodozen backend.
This script helps you set up the development environment.
"""

import os
import subprocess
import sys
from pathlib import Path

def run_command(command, cwd=None):
    """Run a shell command and return the result."""
    try:
        result = subprocess.run(
            command, shell=True, check=True, cwd=cwd,
            capture_output=True, text=True
        )
        return result.stdout
    except subprocess.CalledProcessError as e:
        print(f"Error running command: {command}")
        print(f"Error output: {e.stderr}")
        return None

def main():
    """Main setup function."""
    backend_dir = Path(__file__).parent
    
    print("🚀 Setting up Kodozen Backend Development Environment")
    print("=" * 60)
    
    # Check if virtual environment exists
    venv_path = backend_dir / "venv"
    if not venv_path.exists():
        print("📦 Creating virtual environment...")
        run_command("python -m venv venv", cwd=backend_dir)
    
    # Activate virtual environment and install dependencies
    if sys.platform == "win32":
        activate_script = venv_path / "Scripts" / "activate.bat"
        pip_path = venv_path / "Scripts" / "pip.exe"
    else:
        activate_script = venv_path / "bin" / "activate"
        pip_path = venv_path / "bin" / "pip"
    
    print("📦 Installing Python dependencies...")
    run_command(f'"{pip_path}" install -r requirements.txt', cwd=backend_dir)
    
    # Check if .env file exists
    env_file = backend_dir / ".env"
    if not env_file.exists():
        print("📝 Creating .env file from template...")
        env_example = backend_dir / ".env.example"
        if env_example.exists():
            import shutil
            shutil.copy(env_example, env_file)
            print("✅ .env file created. Please update it with your settings.")
        else:
            print("⚠️ .env.example file not found!")
    
    print("\n🎉 Backend setup complete!")
    print("\nNext steps:")
    print("1. Update the .env file with your database credentials")
    print("2. Make sure PostgreSQL is running")
    print("3. Run database migrations: alembic upgrade head")
    print("4. Start the development server: uvicorn app.main:app --reload")
    
    print("\n📚 Useful commands:")
    print("- Create migration: alembic revision --autogenerate -m 'description'")
    print("- Apply migrations: alembic upgrade head")
    print("- Start server: uvicorn app.main:app --reload")
    print("- Run tests: pytest")

if __name__ == "__main__":
    main()
