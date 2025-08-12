import { useState } from 'react'
import { Button } from '@/components/ui/button'

interface ApiClientProps {
  baseUrl?: string
}

export function ApiClient({ baseUrl = 'http://localhost:8000' }: ApiClientProps) {
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET')
  const [url, setUrl] = useState('')
  const [headers, setHeaders] = useState('{\n  "Content-Type": "application/json"\n}')
  const [body, setBody] = useState('')
  const [response, setResponse] = useState<{
    status: number
    data: unknown
    headers: Record<string, string>
  } | null>(null)
  const [loading, setLoading] = useState(false)

  const sendRequest = async () => {
    setLoading(true)
    try {
      const requestHeaders = JSON.parse(headers)
      const requestOptions: RequestInit = {
        method,
        headers: requestHeaders,
      }

      if (method !== 'GET' && body) {
        requestOptions.body = body
      }

      const fullUrl = url.startsWith('http') ? url : `${baseUrl}${url}`
      const res = await fetch(fullUrl, requestOptions)
      
      const responseHeaders: Record<string, string> = {}
      res.headers.forEach((value, key) => {
        responseHeaders[key] = value
      })

      const responseData = await res.json().catch(() => res.text())
      
      setResponse({
        status: res.status,
        data: responseData,
        headers: responseHeaders,
      })
    } catch (error) {
      setResponse({
        status: 0,
        data: { error: error instanceof Error ? error.message : 'Unknown error' },
        headers: {},
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-4 border border-gray-300 rounded-lg bg-white">
      <h3 className="text-lg font-semibold mb-4">API Client</h3>
      
      <div className="space-y-4">
        {/* Method and URL */}
        <div className="flex gap-2">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as typeof method)}
            className="px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>
          
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="/api/v1/endpoint"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
          />
          
          <Button onClick={sendRequest} disabled={loading}>
            {loading ? 'Sending...' : 'Send'}
          </Button>
        </div>

        {/* Headers */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Headers
          </label>
          <textarea
            value={headers}
            onChange={(e) => setHeaders(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md font-mono text-sm"
          />
        </div>

        {/* Body (for non-GET requests) */}
        {method !== 'GET' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Request Body
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={6}
              placeholder='{\n  "key": "value"\n}'
              className="w-full px-3 py-2 border border-gray-300 rounded-md font-mono text-sm"
            />
          </div>
        )}

        {/* Response */}
        {response && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Response
            </label>
            <div className="border border-gray-300 rounded-md">
              <div className="px-3 py-2 bg-gray-50 border-b border-gray-300">
                <span className={`font-medium ${
                  response.status >= 200 && response.status < 300 
                    ? 'text-green-600' 
                    : 'text-red-600'
                }`}>
                  Status: {response.status}
                </span>
              </div>
              <pre className="p-3 text-sm font-mono overflow-auto max-h-64">
                {JSON.stringify(response.data, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
