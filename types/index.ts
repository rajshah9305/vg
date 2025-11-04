// Generated File Types
export interface GeneratedFile {
  filePath: string
  content: string
}

// API Response Types
export interface APIError {
  error: string
  type?: 'validation' | 'server' | 'configuration' | 'error'
}

export interface StreamChunk {
  chunk?: string
  type?: 'chunk' | 'complete' | 'error'
  files?: GeneratedFile[]
  error?: string
}

// Component Props Types
export interface GenerationProcessProps {
  appName: string
  description: string
  onReset: () => void
}

export interface LivePreviewProps {
  streamedText: string
  generatedFiles: GeneratedFile[]
  appName: string
}

export interface ReviewExportProps {
  files: GeneratedFile[]
  appName: string
  onReset: () => void
  streamedText?: string
}

// Code Categories
export type CodeCategory = 'frontend' | 'backend' | 'database' | 'env' | 'package' | 'preview'
