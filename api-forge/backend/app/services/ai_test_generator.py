from typing import Optional
import httpx
from app.core.config import settings

class AITestGenerator:
    """Service for generating test cases using DeepSeek R1 via OpenRouter."""
    
    def __init__(self):
        self.openrouter_api_key = settings.OPENROUTER_API_KEY
        self.model = "deepseek/deepseek-r1"
        self.api_url = "https://openrouter.ai/api/v1/chat/completions"
    
    async def generate_tests(self, code: str, endpoint_info: dict) -> str:
        """
        Generate test cases for the provided code using DeepSeek R1.
        
        Args:
            code: The Python function code to generate tests for
            endpoint_info: Information about the endpoint (method, path, parameters)
        
        Returns:
            Generated test code as a string
        """
        if not self.openrouter_api_key:
            return self._generate_fallback_tests(endpoint_info)
            
        prompt = self._create_prompt(code, endpoint_info)
        
        try:
            return await self._generate_with_deepseek(prompt)
        except Exception as e:
            print(f"Error generating tests with DeepSeek: {e}")
            return self._generate_fallback_tests(endpoint_info)
    
    def _create_prompt(self, code: str, endpoint_info: dict) -> str:
        """Create a prompt for AI test generation."""
        return f"""You are an expert Python developer specializing in API testing with FastAPI and pytest.

Given the following FastAPI endpoint code, generate comprehensive test cases:

Code:
```python
{code}
```

Endpoint Information:
- Method: {endpoint_info.get('method', 'GET')}
- Path: {endpoint_info.get('path', '/unknown')}
- Parameters: {endpoint_info.get('parameters', [])}

Please generate Python test cases using pytest and FastAPI's TestClient that cover:

1. **Happy Path Tests**: Test successful requests with valid data
2. **Validation Tests**: Test input validation and error handling
3. **Edge Cases**: Test boundary conditions and edge cases
4. **Authentication Tests**: Test authentication if the endpoint requires it
5. **Status Code Tests**: Verify correct HTTP status codes

Requirements:
- Use FastAPI's TestClient for testing
- Include necessary imports (pytest, FastAPI TestClient, etc.)
- Follow pytest naming conventions (test_*)
- Include descriptive docstrings for each test
- Use appropriate assertions
- Make tests independent and repeatable

Format the response as valid Python code that can be directly saved to a test file and executed.

Example structure:
```python
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_endpoint_success():
    \"\"\"Test successful request\"\"\"
    # test implementation
    
def test_endpoint_validation_error():
    \"\"\"Test validation errors\"\"\"
    # test implementation
```

Generate ONLY the test code, no explanations or markdown formatting."""
    
    async def _generate_with_deepseek(self, prompt: str) -> str:
        """Generate tests using DeepSeek R1 via OpenRouter."""
        headers = {
            "Authorization": f"Bearer {self.openrouter_api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:8000",  # Optional, for analytics
            "X-Title": "Kodozen Test Generator"     # Optional, for analytics
        }
        
        data = {
            "model": self.model,
            "messages": [
                {
                    "role": "system",
                    "content": "You are an expert Python developer specializing in API testing. Generate high-quality, comprehensive test cases using pytest and FastAPI TestClient."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "max_tokens": 2000,
            "temperature": 0.3,  # Lower temperature for more consistent code generation
            "top_p": 0.9
        }
        
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                self.api_url,
                headers=headers,
                json=data
            )
            response.raise_for_status()
            result = response.json()
            
            if "choices" in result and len(result["choices"]) > 0:
                generated_content = result["choices"][0]["message"]["content"]
                
                # Clean up the response to extract just the Python code
                if "```python" in generated_content:
                    # Extract code from markdown code blocks
                    start = generated_content.find("```python") + 9
                    end = generated_content.find("```", start)
                    if end != -1:
                        generated_content = generated_content[start:end].strip()
                
                return generated_content
            else:
                raise Exception("No content generated by AI")
    
    def _generate_fallback_tests(self, endpoint_info: dict) -> str:
        """Generate basic fallback tests when AI is not available."""
        method = endpoint_info.get('method', 'GET').lower()
        path = endpoint_info.get('path', '/test')
        clean_path = path.replace('/', '_').replace('{', '').replace('}', '').strip('_')
        
        return f'''import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_{method}_{clean_path}_success():
    """Test successful {method.upper()} request to {path}"""
    response = client.{method}("{path}")
    assert response.status_code in [200, 201, 204]

def test_{method}_{clean_path}_validation():
    """Test validation for {method.upper()} request to {path}"""
    # Add specific validation tests based on your endpoint requirements
    pass

def test_{method}_{clean_path}_authentication():
    """Test authentication requirements for {path}"""
    # Add authentication tests if endpoint requires auth
    pass

def test_{method}_{clean_path}_not_found():
    """Test 404 response for non-existent resource"""
    if "{'{'}id{'}'}" in "{path}":
        response = client.{method}("{path}".replace("{'{'}id{'}'}", "999999"))
        assert response.status_code == 404
'''

# Global instance
ai_test_generator = AITestGenerator()
