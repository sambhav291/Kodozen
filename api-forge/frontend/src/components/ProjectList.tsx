import { useEffect } from 'react'
import { useProjectStore } from '../stores/projectStore'
import { useAuthStore } from '../stores/authStore'
import { Folder, Clock, User } from 'lucide-react'

interface Project {
  id: number
  name: string
  description?: string
  code_content: string
  owner_id: number
  created_at: string
  updated_at?: string
}

interface ProjectListProps {
  onProjectSelect: (project: Project) => void
}

export function ProjectList({ onProjectSelect }: ProjectListProps) {
  const { isAuthenticated } = useAuthStore()
  const { 
    projects, 
    currentProject,
    isLoading, 
    error, 
    loadProjects,
    setCurrentProject,
    clearError 
  } = useProjectStore()
  
  useEffect(() => {
    if (isAuthenticated) {
      loadProjects()
    }
  }, [isAuthenticated, loadProjects])
  
  const handleProjectSelect = (project: Project) => {
    setCurrentProject(project)
    onProjectSelect(project)
  }
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  
  if (!isAuthenticated) {
    return (
      <div className="p-4 text-center text-gray-500">
        <User className="h-12 w-12 mx-auto mb-2 opacity-50" />
        <p>Please sign in to see your projects</p>
      </div>
    )
  }
  
  if (isLoading) {
    return (
      <div className="p-4 text-center text-gray-500">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
        <p>Loading projects...</p>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="p-4">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <div className="flex items-center justify-between">
            <span>{error}</span>
            <button 
              onClick={clearError}
              className="text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        </div>
      </div>
    )
  }
  
  if (projects.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        <Folder className="h-12 w-12 mx-auto mb-2 opacity-50" />
        <p className="mb-2">No projects yet</p>
        <p className="text-sm">Save your first project to see it here</p>
      </div>
    )
  }
  
  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <Folder className="h-5 w-5 mr-2" />
        Your Projects ({projects.length})
      </h3>
      
      <div className="space-y-2">
        {projects.map((project) => (
          <div
            key={project.id}
            className={`p-3 border rounded-lg cursor-pointer transition-colors ${
              currentProject?.id === project.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
            onClick={() => handleProjectSelect(project)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-gray-900 truncate">
                  {project.name}
                </h4>
                {project.description && (
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                    {project.description}
                  </p>
                )}
                <div className="flex items-center mt-2 text-xs text-gray-500">
                  <Clock className="h-3 w-3 mr-1" />
                  <span>
                    {project.updated_at 
                      ? `Updated ${formatDate(project.updated_at)}`
                      : `Created ${formatDate(project.created_at)}`
                    }
                  </span>
                </div>
              </div>
              
              <div className="flex items-center space-x-1 ml-2">
                {currentProject?.id === project.id && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Current
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
