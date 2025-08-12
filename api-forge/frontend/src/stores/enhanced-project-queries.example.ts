// Example: Enhanced project management with React Query
// This would be for a larger, more complex application

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../lib/api'
import { useAuthStore } from './authStore'

// React Query hooks for projects
export const useProjects = () => {
  const { isAuthenticated } = useAuthStore()
  
  return useQuery({
    queryKey: ['projects'],
    queryFn: () => apiClient.getProjects(),
    enabled: isAuthenticated, // Only fetch when authenticated
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    cacheTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  })
}

export const useProject = (id: number) => {
  return useQuery({
    queryKey: ['projects', id],
    queryFn: () => apiClient.getProject(id),
    enabled: !!id,
  })
}

export const useCreateProject = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: apiClient.createProject,
    onSuccess: () => {
      // Invalidate and refetch projects list
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
    onError: (error) => {
      console.error('Failed to create project:', error)
    }
  })
}

export const useUpdateProject = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, updates }: { id: number, updates: any }) => 
      apiClient.updateProject(id, updates),
    onMutate: async ({ id, updates }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['projects', id] })
      
      // Snapshot previous value
      const previousProject = queryClient.getQueryData(['projects', id])
      
      // Optimistically update
      queryClient.setQueryData(['projects', id], (old: any) => ({
        ...old,
        ...updates
      }))
      
      return { previousProject }
    },
    onError: (err, variables, context) => {
      // Rollback on error
      queryClient.setQueryData(
        ['projects', variables.id], 
        context?.previousProject
      )
    },
    onSettled: (data, error, variables) => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: ['projects', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

// Advanced: Real-time updates with WebSocket integration
export const useProjectRealtime = (projectId: number) => {
  const queryClient = useQueryClient()
  
  React.useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8000/ws/projects/${projectId}`)
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      
      // Update cache with real-time data
      queryClient.setQueryData(['projects', projectId], data)
    }
    
    return () => ws.close()
  }, [projectId, queryClient])
}

// Usage in components:
/*
function ProjectEditor() {
  const { data: projects, isLoading, error } = useProjects()
  const createProject = useCreateProject()
  const updateProject = useUpdateProject()
  
  const handleSave = async (projectData) => {
    if (projectData.id) {
      await updateProject.mutateAsync({ id: projectData.id, updates: projectData })
    } else {
      await createProject.mutateAsync(projectData)
    }
  }
  
  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>
  
  return (
    <div>
      {projects?.map(project => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  )
}
*/
