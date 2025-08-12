import { create } from 'zustand'
import { apiClient } from '../lib/api'

interface Project {
  id: number
  name: string
  description?: string
  code_content: string
  owner_id: number
  created_at: string
  updated_at?: string
}

interface ProjectState {
  projects: Project[]
  currentProject: Project | null
  isLoading: boolean
  error: string | null
  isSaving: boolean
  isDeploying: boolean
  deploymentStatus: 'idle' | 'deploying' | 'success' | 'error'
  deploymentMessage: string | null
  
  // Actions
  loadProjects: () => Promise<void>
  createProject: (name: string, description?: string, codeContent?: string) => Promise<Project>
  updateProject: (id: number, updates: Partial<Project>) => Promise<void>
  saveCurrentProject: (codeContent: string) => Promise<void>
  setCurrentProject: (project: Project | null) => void
  deployProject: (codeContent: string) => Promise<void>
  clearError: () => void
}

export const useProjectStore = create<ProjectState>()((set, get) => ({
  projects: [],
  currentProject: null,
  isLoading: false,
  error: null,
  isSaving: false,
  isDeploying: false,
  deploymentStatus: 'idle',
  deploymentMessage: null,

  loadProjects: async () => {
    set({ isLoading: true, error: null })
    
    try {
      const projects: Project[] = await apiClient.getProjects()
      set({ projects, isLoading: false })
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to load projects'
      })
    }
  },

  createProject: async (name: string, description?: string, codeContent: string = '') => {
    set({ isLoading: true, error: null })
    
    try {
      const project: Project = await apiClient.createProject({ 
        name, 
        description,
        code_content: codeContent
      })
      
      const { projects } = get()
      set({ 
        projects: [...projects, project],
        currentProject: project,
        isLoading: false 
      })
      
      return project
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to create project'
      })
      throw error
    }
  },

  updateProject: async (id: number, updates: Partial<Project>) => {
    set({ isSaving: true, error: null })
    
    try {
      const updatedProject: Partial<Project> = await apiClient.updateProject(id, updates)
      
      const { projects, currentProject } = get()
      const newProjects = projects.map(p => p.id === id ? { ...p, ...updatedProject } : p)
      
      set({ 
        projects: newProjects,
        currentProject: currentProject?.id === id ? { ...currentProject, ...updatedProject } : currentProject,
        isSaving: false 
      })
    } catch (error) {
      set({
        isSaving: false,
        error: error instanceof Error ? error.message : 'Failed to update project'
      })
      throw error
    }
  },

  saveCurrentProject: async (codeContent: string) => {
    const { currentProject } = get()
    
    if (!currentProject) {
      // Create new project if none exists
      const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ')
      await get().createProject(
        `API Project ${timestamp}`,
  'Auto-saved project from Kodozen',
        codeContent
      )
      return
    }
    
    // Update existing project
    await get().updateProject(currentProject.id, { 
      code_content: codeContent,
      updated_at: new Date().toISOString()
    })
  },

  setCurrentProject: (project: Project | null) => {
    set({ currentProject: project })
  },

  deployProject: async (codeContent: string) => {
    set({ 
      isDeploying: true, 
      deploymentStatus: 'deploying',
      deploymentMessage: 'Preparing deployment...',
      error: null 
    })
    
    try {
      // First, save the project
      await get().saveCurrentProject(codeContent)
      
      // Simulate deployment process
      set({ deploymentMessage: 'Building Docker image...' })
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      set({ deploymentMessage: 'Pushing to registry...' })
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      set({ deploymentMessage: 'Deploying to cloud...' })
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      set({
        isDeploying: false,
        deploymentStatus: 'success',
        deploymentMessage: 'Deployment successful! Your API is now live.',
      })
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        set({ deploymentStatus: 'idle', deploymentMessage: null })
      }, 5000)
      
    } catch (error) {
      set({
        isDeploying: false,
        deploymentStatus: 'error',
        deploymentMessage: error instanceof Error ? error.message : 'Deployment failed',
        error: error instanceof Error ? error.message : 'Deployment failed'
      })
    }
  },

  clearError: () => {
    set({ error: null })
  }
}))
