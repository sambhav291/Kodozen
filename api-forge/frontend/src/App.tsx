import { useState, useEffect } from 'react'
import { Workspace } from './components/Workspace'
import { AuthModal } from './components/AuthModal'
import { useApiClient } from './lib/api'
import './App.css'

interface User {
  id: number
  email: string
  username: string
  is_active: boolean
}

function App() {
  const [showWorkspace, setShowWorkspace] = useState(false)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const apiClient = useApiClient()

  // Check authentication status on app load
  useEffect(() => {
    const checkAuth = async () => {
      if (apiClient.isAuthenticated()) {
        try {
          const user = await apiClient.getCurrentUser() as User
          setCurrentUser(user)
        } catch {
          // Token might be invalid, clear it
          apiClient.clearToken()
        }
      }
      setIsCheckingAuth(false)
    }

    checkAuth()
  }, [apiClient])

  const handleSignIn = () => {
    setIsAuthModalOpen(true)
  }

  const handleSignOut = () => {
    apiClient.clearToken()
    setCurrentUser(null)
    setShowWorkspace(false)
  }

  const handleAuthSuccess = async () => {
    try {
      const user = await apiClient.getCurrentUser() as User
      setCurrentUser(user)
    } catch (error) {
      console.error('Failed to fetch user after authentication:', error)
    }
  }

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Kodozen...</p>
        </div>
      </div>
    )
  }

  if (showWorkspace) {
    return <Workspace />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">🔨 Kodozen</h1>
              <span className="ml-2 text-sm text-gray-500">Real-Time API Development Environment</span>
            </div>
            <nav className="flex space-x-4">
              <button className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                Projects
              </button>
              <button className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                Documentation
              </button>
              {currentUser ? (
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-700">
                    Welcome, {currentUser.username || currentUser.email}
                  </span>
                  <button 
                    onClick={handleSignOut}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button 
                  onClick={handleSignIn}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Sign In
                </button>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Welcome to Kodozen
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Build, test, and document your APIs all in one place with AI-powered assistance
            </p>
            
            {/* Authentication Status Banner */}
            {currentUser ? (
              <div className="mb-8 bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center justify-center">
                  <span className="text-green-600 mr-2">✅</span>
                  <span className="text-green-800 font-medium">
                    Authenticated as {currentUser.username || currentUser.email}
                  </span>
                  <span className="ml-2 text-green-600">🤖 AI Features Unlocked</span>
                </div>
              </div>
            ) : (
              <div className="mb-8 bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-center justify-center">
                  <span className="text-amber-600 mr-2">⚠️</span>
                  <span className="text-amber-800 font-medium">
                    Sign in to unlock AI-powered test generation with DeepSeek R1
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  🎨 Code Editor
                </h3>
                <p className="text-gray-600">
                  VS Code-like experience powered by Monaco Editor with syntax highlighting and IntelliSense
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  🌐 API Client
                </h3>
                <p className="text-gray-600">
                  Test your endpoints directly with a built-in API client supporting all HTTP methods
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md border-2 border-blue-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  🤖 AI Test Generation
                </h3>
                <p className="text-gray-600">
                  Automatically generate comprehensive test cases using DeepSeek R1 via OpenRouter
                </p>
                <div className="mt-3 text-xs text-blue-600 bg-blue-50 p-2 rounded">
                  <strong>✨ New:</strong> Powered by DeepSeek R1
                </div>
              </div>
            </div>
            
            <div className="mt-12">
              <button 
                onClick={() => setShowWorkspace(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-lg font-medium"
              >
                {currentUser ? '🚀 Launch Workspace' : '🚀 Get Started'}
              </button>
              {!currentUser && (
                <p className="mt-2 text-sm text-gray-500">
                  You can explore the workspace without signing in, but AI features require authentication
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-gray-800 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p>&copy; 2025 Kodozen. Built with ❤️ for developers.</p>
            <p className="mt-2 text-sm text-gray-400">
              Powered by FastAPI, React, Monaco Editor, and DeepSeek R1
            </p>
          </div>
        </div>
      </footer>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  )
}

export default App
