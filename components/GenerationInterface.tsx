'use client'

import { useState } from 'react'
import GenerationProcess from './GenerationProcess'
export default function GenerationInterface() {
  const [appName, setAppName] = useState('')
  const [description, setDescription] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [showProcess, setShowProcess] = useState(false)

  const handleGenerate = () => {
    const trimmedAppName = appName.trim()
    const trimmedDescription = description.trim()

    if (!trimmedAppName) {
      alert('Please provide an app name')
      return
    }

    if (!trimmedDescription) {
      alert('Please provide a description')
      return
    }

    if (trimmedDescription.length < 10) {
      alert('Please provide a more detailed description (at least 10 characters)')
      return
    }

    if (trimmedAppName.length > 100) {
      alert('App name must be 100 characters or less')
      return
    }

    if (trimmedDescription.length > 5000) {
      alert('Description must be 5000 characters or less')
      return
    }

    setIsGenerating(true)
    setShowProcess(true)
  }

  const handleReset = () => {
    setShowProcess(false)
    setIsGenerating(false)
    setAppName('')
    setDescription('')
  }

  if (showProcess) {
    return (
      <GenerationProcess
        appName={appName}
        description={description}
        onReset={handleReset}
      />
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8 border border-gray-200">
        <h2 className="text-3xl font-bold text-black mb-6 text-center">
          Describe Your Application
        </h2>

        <div className="space-y-6">
          <div>
            <label
              htmlFor="appName"
              className="block text-sm font-semibold text-black mb-2"
            >
              App Name
            </label>
            <input
              type="text"
              id="appName"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="e.g., Todo App, Blog Platform, E-commerce Store"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#FF6600] focus:outline-none text-black placeholder-gray-400"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-black mb-2"
            >
              Detailed Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your application in detail. Include features, functionality, data models, user interactions, etc. The more detailed, the better the generated application will be."
              rows={10}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#FF6600] focus:outline-none text-black placeholder-gray-400 resize-none"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={!appName.trim() || !description.trim()}
            className="w-full bg-[#FF6600] hover:bg-[#FF5500] text-white font-bold py-4 px-6 rounded-lg transition-colors duration-200 disabled:bg-gray-300 disabled:cursor-not-allowed disabled:text-gray-500 text-lg"
          >
            Generate App
          </button>
        </div>

        <div className="mt-8 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <h3 className="font-semibold text-black mb-2">💡 Tips for Best Results:</h3>
          <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
            <li>Be specific about features and functionality</li>
            <li>Mention data models and relationships</li>
            <li>Describe user interactions and workflows</li>
            <li>Include any specific design preferences</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
