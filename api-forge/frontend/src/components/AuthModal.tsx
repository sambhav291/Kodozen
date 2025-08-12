import { useState } from 'react'
import { Login } from './Login'
import { Register } from './Register'
import { useApiClient } from '../lib/api'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
  defaultMode?: 'login' | 'register'
}

export function AuthModal({ isOpen, onClose, onSuccess, defaultMode = 'login' }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode)
  const apiClient = useApiClient()

  const handleSuccess = () => {
    onSuccess?.()
    onClose()
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className="w-full max-w-md mx-auto relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute -top-2 -right-2 w-8 h-8 bg-white dark:bg-gray-800 rounded-full shadow-lg flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 z-10"
        >
          ✕
        </button>

        {/* Auth form */}
        {mode === 'login' ? (
          <Login
            onSuccess={handleSuccess}
            onToggleMode={() => setMode('register')}
            showToggle={true}
          />
        ) : (
          <Register
            onSuccess={handleSuccess}
            onToggleMode={() => setMode('login')}
            showToggle={true}
          />
        )}

        {/* Debug info for development */}
        {import.meta.env.DEV && (
          <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
            <div className="text-xs text-yellow-700 dark:text-yellow-400">
              <p><strong>Development Mode</strong></p>
              <p>API URL: {import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'}</p>
              <p>Authenticated: {apiClient.isAuthenticated() ? 'Yes' : 'No'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
