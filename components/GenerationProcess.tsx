'use client'

import { useState, useEffect, useRef } from 'react'
import LivePreview from './LivePreview'
import ReviewExport from './ReviewExport'
import type { GeneratedFile, GenerationProcessProps } from '@/types'

export default function GenerationProcess({ appName, description, onReset }: GenerationProcessProps) {
  const [streamedText, setStreamedText] = useState('')
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([])
  const [isComplete, setIsComplete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const codeContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const generateCode = async () => {
      try {
        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ appName, description }),
        })

        if (!response.ok) {
          throw new Error('Failed to start generation')
        }

        const reader = response.body?.getReader()
        const decoder = new TextDecoder()

        if (!reader) {
          throw new Error('No response body')
        }

        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6))
                
                if (data.error) {
                  setError(data.error)
                  return
                }
                
                if (data.chunk) {
                  setStreamedText((prev) => prev + data.chunk)
                  // Auto-scroll to bottom
                  if (codeContainerRef.current) {
                    codeContainerRef.current.scrollTop = codeContainerRef.current.scrollHeight
                  }
                }
                
                if (data.type === 'complete' && data.files) {
                  setGeneratedFiles(data.files)
                  setIsComplete(true)
                }
              } catch (parseError) {
                console.error('Error parsing SSE data:', parseError)
                // Don't break the stream on parse errors, just log and continue
                if (process.env.NODE_ENV === 'development') {
                  console.warn('SSE parse error (non-fatal):', parseError)
                }
              }
            }
          }
        }
      } catch (err: any) {
        const errorMessage = err?.message || err?.toString() || 'Generation failed. Please try again.'
        setError(errorMessage)
        console.error('Generation error:', err)
        
        // Log error details for debugging in development
        if (process.env.NODE_ENV === 'development') {
          console.error('Error details:', {
            message: err?.message,
            stack: err?.stack,
            name: err?.name
          })
        }
      }
    }

    generateCode()
  }, [appName, description])

  if (isComplete && generatedFiles.length > 0) {
    return (
      <ReviewExport
        files={generatedFiles}
        appName={appName}
        onReset={onReset}
        streamedText={streamedText}
      />
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-black">
          Generating: <span className="text-[#FF6600]">{appName}</span>
        </h2>
        <button
          onClick={onReset}
          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-black rounded-lg transition-colors"
        >
          Cancel
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Live Code Streaming */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
          <div className="bg-[#FF6600] text-white px-4 py-3 font-semibold">
            Live Code Generation
          </div>
          <div
            ref={codeContainerRef}
            className="p-4 h-[600px] overflow-y-auto bg-gray-900 text-green-400 font-mono text-sm"
            style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
          >
            {streamedText || (
              <div className="text-gray-500">
                Starting generation... Please wait.
              </div>
            )}
          </div>
        </div>

        {/* Live Preview */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
          <div className="bg-[#FF6600] text-white px-4 py-3 font-semibold">
            Live Application Preview
          </div>
          <div className="p-4 h-[600px] overflow-y-auto bg-white">
            <LivePreview
              streamedText={streamedText}
              generatedFiles={generatedFiles}
              appName={appName}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 font-semibold">Error: {error}</p>
          <button
            onClick={onReset}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Go Back
          </button>
        </div>
      )}

      {!error && !isComplete && (
        <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#FF6600]"></div>
            <span className="text-black font-semibold">Generating your application...</span>
          </div>
        </div>
      )}
    </div>
  )
}
