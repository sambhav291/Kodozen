import { useRef, useEffect, useCallback, useState } from 'react'
import * as monaco from 'monaco-editor'
import { useApiClient } from '../lib/api'
import { Button } from './Button'

interface CodeEditorProps {
  value: string
  onChange: (value: string) => void
  language?: string
  theme?: string
  height?: string
  options?: monaco.editor.IStandaloneEditorConstructionOptions
}

export function CodeEditor({
  value,
  onChange,
  language = 'python',
  theme = 'vs-dark',
  height = '400px',
  options = {}
}: CodeEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const monacoRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null)
  const apiClient = useApiClient()
  const [isGeneratingTests, setIsGeneratingTests] = useState(false)
  const [generatedTests, setGeneratedTests] = useState<string>('')

  // Memoize the onChange callback to prevent unnecessary re-renders
  const handleChange = useCallback(onChange, [onChange])

  const generateTests = async () => {
    if (!monacoRef.current || !apiClient.isAuthenticated()) {
      alert('Please sign in to use AI test generation')
      return
    }

    setIsGeneratingTests(true)
    
    try {
      const code = monacoRef.current.getValue()
      const selection = monacoRef.current.getSelection()
      const selectedCode = selection 
        ? monacoRef.current.getModel()?.getValueInRange(selection) 
        : code

      if (!selectedCode?.trim()) {
        alert('Please select some code or ensure the editor has content')
        return
      }

      // Extract endpoint info from the code (basic parsing)
      const endpointInfo = parseEndpointInfo(selectedCode)

      const response = await apiClient.post('/ai/generate-tests', {
        code: selectedCode,
        endpoint_info: endpointInfo
      })

      if (response.success) {
        setGeneratedTests(response.generated_tests)
        
        // Create a new editor window with the generated tests
        const testWindow = window.open('', '_blank')
        if (testWindow) {
          testWindow.document.write(`
            <html>
              <head>
                <title>Generated Tests - Kodozen</title>
                <style>
                  body { 
                    font-family: 'Courier New', monospace; 
                    margin: 20px; 
                    background: #1e1e1e; 
                    color: #d4d4d4; 
                  }
                  pre { 
                    background: #2d2d30; 
                    padding: 15px; 
                    border-radius: 5px; 
                    overflow-x: auto; 
                    white-space: pre-wrap;
                  }
                  .header {
                    background: #007acc;
                    color: white;
                    padding: 10px;
                    margin: -20px -20px 20px -20px;
                    border-radius: 0;
                  }
                  .copy-btn {
                    background: #0e639c;
                    color: white;
                    border: none;
                    padding: 8px 16px;
                    border-radius: 4px;
                    cursor: pointer;
                    margin-bottom: 10px;
                  }
                  .copy-btn:hover {
                    background: #1177bb;
                  }
                </style>
              </head>
              <body>
                <div class="header">
                  <h2>🤖 AI Generated Tests - DeepSeek R1</h2>
                  <p>Generated comprehensive test cases for your FastAPI endpoint</p>
                </div>
                <button class="copy-btn" onclick="navigator.clipboard.writeText(document.getElementById('code').textContent)">
                  📋 Copy to Clipboard
                </button>
                <pre id="code">${response.generated_tests}</pre>
                <script>
                  // Add syntax highlighting if needed
                  console.log('Generated tests loaded successfully');
                </script>
              </body>
            </html>
          `)
          testWindow.document.close()
        }
      } else {
        alert(`Test generation failed: ${response.message || 'Unknown error'}`)
      }
    } catch (error: any) {
      console.error('Error generating tests:', error)
      alert(`Failed to generate tests: ${error.message || 'Network error'}`)
    } finally {
      setIsGeneratingTests(false)
    }
  }

  // Simple parser to extract endpoint information from FastAPI code
  const parseEndpointInfo = (code: string) => {
    const methodMatch = code.match(/@app\.(get|post|put|delete|patch)\(['"]([^'"]+)['"]/)
    const pathMatch = code.match(/def\s+(\w+)\s*\(/)
    
    return {
      method: methodMatch ? methodMatch[1].toUpperCase() : 'GET',
      path: methodMatch ? methodMatch[2] : '/unknown',
      function_name: pathMatch ? pathMatch[1] : 'unknown_function',
      parameters: extractParameters(code)
    }
  }

  const extractParameters = (code: string) => {
    // Extract function parameters (basic parsing)
    const funcMatch = code.match(/def\s+\w+\s*\(([^)]*)\)/)
    if (funcMatch && funcMatch[1]) {
      return funcMatch[1].split(',').map(param => param.trim()).filter(p => p && !p.includes('self'))
    }
    return []
  }

  useEffect(() => {
    if (editorRef.current) {
      // Initialize Monaco Editor
      monacoRef.current = monaco.editor.create(editorRef.current, {
        value,
        language,
        theme,
        automaticLayout: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        fontSize: 14,
        lineNumbers: 'on',
        roundedSelection: false,
        scrollbar: {
          vertical: 'visible',
          horizontal: 'visible',
        },
        contextmenu: true,
        ...options,
      })

      // Listen for content changes
      monacoRef.current.onDidChangeModelContent(() => {
        const currentValue = monacoRef.current?.getValue() || ''
        handleChange(currentValue)
      })

      // Add custom context menu for AI test generation
      monacoRef.current.addAction({
        id: 'generate-tests',
        label: '🤖 Generate Tests with AI',
        contextMenuGroupId: 'modification',
        contextMenuOrder: 1.5,
        run: generateTests,
      })
    }

    return () => {
      monacoRef.current?.dispose()
    }
  }, [value, language, theme, options, handleChange])

  useEffect(() => {
    if (monacoRef.current && monacoRef.current.getValue() !== value) {
      monacoRef.current.setValue(value)
    }
  }, [value])

  useEffect(() => {
    if (monacoRef.current) {
      monaco.editor.setTheme(theme)
    }
  }, [theme])

  return (
    <div className="space-y-2">
      {/* AI Test Generation Button */}
      <div className="flex items-center justify-between bg-gray-100 dark:bg-gray-800 p-2 rounded-t-md">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Code Editor
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {language}
          </span>
        </div>
        <Button
          onClick={generateTests}
          disabled={isGeneratingTests || !apiClient.isAuthenticated()}
          size="sm"
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1"
        >
          {isGeneratingTests ? (
            <>
              <span className="animate-spin mr-1">⚡</span>
              Generating Tests...
            </>
          ) : (
            <>
              🤖 Generate Tests with AI
            </>
          )}
        </Button>
      </div>
      
      {/* Monaco Editor */}
      <div className="border border-gray-300 dark:border-gray-600 rounded-b-md overflow-hidden">
        <div
          ref={editorRef}
          style={{ height }}
          className="w-full"
        />
      </div>
      
      {/* Status message for non-authenticated users */}
      {!apiClient.isAuthenticated() && (
        <div className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 p-2 rounded">
          💡 Sign in to unlock AI-powered test generation with DeepSeek R1
        </div>
      )}
    </div>
  )
}
