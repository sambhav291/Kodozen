import { useState, useEffect } from 'react'
import { CodeEditor } from './CodeEditor'
import { ApiClient } from './ApiClient'
import { ProjectList } from './ProjectList'
import { Button } from '@/components/ui/button'
import { useProjectStore } from '../stores/projectStore'
import { useAuthStore } from '../stores/authStore'
import { Save, Rocket, AlertCircle, CheckCircle, Loader2 } from 'lucide-react'

const defaultCode = `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="My API", description="A sample API")

class Item(BaseModel):
    name: str
    description: str = None
    price: float
    tax: float = None

@app.get("/")
def read_root():
    return {"Hello": "World"}

@app.get("/items/{item_id}")
def read_item(item_id: int, q: str = None):
    return {"item_id": item_id, "q": q}

@app.post("/items/")
def create_item(item: Item):
    return item

@app.put("/items/{item_id}")
def update_item(item_id: int, item: Item):
    return {"item_id": item_id, **item.dict()}
`

export function Workspace() {
  const [code, setCode] = useState(defaultCode)
  const [activeTab, setActiveTab] = useState<'editor' | 'client' | 'docs' | 'projects'>('editor')
  
  const { isAuthenticated } = useAuthStore()
  const { 
    currentProject, 
    isSaving, 
    isDeploying, 
    deploymentStatus, 
    deploymentMessage,
    error,
    saveCurrentProject,
    deployProject,
    clearError,
    loadProjects
  } = useProjectStore()
  
  // Load projects on mount if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadProjects()
    }
  }, [isAuthenticated, loadProjects])
  
  // Update code when current project changes
  useEffect(() => {
    if (currentProject?.code_content) {
      setCode(currentProject.code_content)
    }
  }, [currentProject])
  
  const handleSaveProject = async () => {
    if (!isAuthenticated) {
      alert('Please sign in to save projects')
      return
    }
    
    try {
      await saveCurrentProject(code)
    } catch (error) {
      console.error('Failed to save project:', error)
    }
  }
  
  const handleDeploy = async () => {
    if (!isAuthenticated) {
      alert('Please sign in to deploy projects')
      return
    }
    
    try {
      await deployProject(code)
    } catch (error) {
      console.error('Failed to deploy project:', error)
    }
  }
  
  const handleProjectSelect = (project: { code_content?: string }) => {
    setCode(project.code_content || defaultCode)
  }
  
  const getDeploymentIcon = () => {
    switch (deploymentStatus) {
      case 'deploying':
        return <Loader2 className="h-4 w-4 animate-spin" />
      case 'success':
        return <CheckCircle className="h-4 w-4" />
      case 'error':
        return <AlertCircle className="h-4 w-4" />
      default:
        return <Rocket className="h-4 w-4" />
    }
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold text-gray-900">Kodozen</h1>
            {currentProject && (
              <div className="text-sm text-gray-600">
                Project: <span className="font-medium">{currentProject.name}</span>
              </div>
            )}
            <div className="flex space-x-1">
              <Button
                variant={activeTab === 'editor' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('editor')}
              >
                Editor
              </Button>
              <Button
                variant={activeTab === 'projects' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('projects')}
              >
                Projects
              </Button>
              <Button
                variant={activeTab === 'client' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('client')}
              >
                API Client
              </Button>
              <Button
                variant={activeTab === 'docs' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('docs')}
              >
                Documentation
              </Button>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleSaveProject}
              disabled={!isAuthenticated || isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Project
                </>
              )}
            </Button>
            <Button 
              size="sm"
              onClick={handleDeploy}
              disabled={!isAuthenticated || isDeploying}
              variant={deploymentStatus === 'success' ? 'default' : deploymentStatus === 'error' ? 'destructive' : 'default'}
            >
              {getDeploymentIcon()}
              <span className="ml-2">
                {isDeploying ? 'Deploying...' : 'Deploy'}
              </span>
            </Button>
          </div>
        </div>
        
        {/* Status Messages */}
        {(deploymentMessage || error) && (
          <div className="mt-2">
            {deploymentMessage && (
              <div className={`text-sm px-3 py-1 rounded-md ${
                deploymentStatus === 'success' 
                  ? 'bg-green-100 text-green-800' 
                  : deploymentStatus === 'error'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-blue-100 text-blue-800'
              }`}>
                {deploymentMessage}
              </div>
            )}
            {error && deploymentStatus !== 'error' && (
              <div className="text-sm px-3 py-1 rounded-md bg-red-100 text-red-800 flex items-center justify-between">
                <span>{error}</span>
                <button 
                  onClick={clearError}
                  className="ml-2 text-red-600 hover:text-red-800"
                >
                  ×
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Panel - Always visible */}
        <div className="w-1/2 border-r border-gray-300 bg-white">
          <div className="h-full flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold">Code Editor</h2>
              <p className="text-sm text-gray-600">
                Write your FastAPI code here. Right-click to generate tests with AI.
              </p>
            </div>
            <div className="flex-1 p-4">
              <CodeEditor
                value={code}
                onChange={setCode}
                language="python"
                height="calc(100vh - 200px)"
              />
            </div>
          </div>
        </div>

        {/* Right Panel - Tabbed content */}
        <div className="w-1/2 bg-white">
          {activeTab === 'projects' && (
            <div className="h-full">
              <ProjectList onProjectSelect={handleProjectSelect} />
            </div>
          )}
          
          {activeTab === 'client' && (
            <div className="h-full p-4">
              <ApiClient />
            </div>
          )}
          
          {activeTab === 'docs' && (
            <div className="h-full p-4">
              <h2 className="text-lg font-semibold mb-4">API Documentation</h2>
              <div className="border border-gray-300 rounded-lg h-full">
                <iframe
                  src="http://localhost:8000/docs"
                  className="w-full h-full rounded-lg"
                  title="API Documentation"
                />
              </div>
            </div>
          )}
          
          {activeTab === 'editor' && (
            <div className="h-full p-4 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <h3 className="text-lg font-medium mb-2">Welcome to Kodozen</h3>
                <p className="mb-4">Switch to other tabs to manage projects, test endpoints, or view documentation.</p>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    onClick={() => setActiveTab('projects')}
                    className="block mx-auto"
                  >
                    View Projects
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setActiveTab('client')}
                    className="block mx-auto"
                  >
                    Open API Client
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setActiveTab('docs')}
                    className="block mx-auto"
                  >
                    View Documentation
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
