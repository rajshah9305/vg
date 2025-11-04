'use client'

import { useEffect, useRef } from 'react'
import type { LivePreviewProps } from '@/types'

export default function LivePreview({ streamedText, generatedFiles, appName }: LivePreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const lastCodeRef = useRef<string>('')

  useEffect(() => {
    if (!iframeRef.current) return

    const iframe = iframeRef.current
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document
    if (!iframeDoc) return

    // 1) Extract the most likely React component file (prefer App.[jt]sx/js)
    let componentCode = ''

    const findAppFile = () => {
      const patterns = [
        /(^|\/)frontend\/src\/App\.(tsx|jsx|js)$/i,
        /(^|\/)src\/App\.(tsx|jsx|js)$/i,
        /(^|\/)App\.(tsx|jsx|js)$/i,
      ]
      for (const pat of patterns) {
        const hit = generatedFiles.find((f) => pat.test(f.filePath))
        if (hit) return hit
      }
      // As a very last resort, look for any file that contains an App component definition
      return generatedFiles.find((f) => /function\s+App\s*\(|const\s+App\s*=/.test(f.content))
    }

    const appFile = findAppFile()

    if (appFile?.content) {
      componentCode = appFile.content
    } else if (streamedText) {
      // Fallback: try to pull App file from the streamed JSON once it forms a valid array
      const jsonMatch = streamedText.match(/\[\s*\{[\s\S]*?\}\s*\]/)
      if (jsonMatch) {
        try {
          const files = JSON.parse(jsonMatch[0])
          const fromStream = (files as any[]).find(
            (f) => typeof f?.filePath === 'string' && /(^|\/)App\.(tsx|jsx|js)$/i.test(f.filePath)
          )
          if (fromStream?.content) componentCode = fromStream.content
        } catch {
          // ignore parsing errors; we'll just skip preview until complete
        }
      }
    }

    // Skip if no code or same as last render
    if (!componentCode || componentCode === lastCodeRef.current) return
    lastCodeRef.current = componentCode

    // 2) Prepare the component code for in-iframe execution
    //    - strip imports/exports
    //    - ensure there is a variable named `App` to render
    const stripped = componentCode
      .replace(/import\s+.*?from\s+['"].*?['"];?\n?/g, '')
      .replace(/export\s+(default\s+)?/g, '')
      .trim()

    // Try to detect a top-level component name to alias to `App` if needed
    const nameMatch =
      /export\s+default\s+function\s+([A-Za-z0-9_]+)/.exec(componentCode) ||
      /function\s+([A-Za-z0-9_]+)\s*\(/.exec(componentCode) ||
      /const\s+([A-Za-z0-9_]+)\s*=\s*(?:\([^)]*\)\s*=>|function)/.exec(componentCode) ||
      /class\s+([A-Za-z0-9_]+)\s+extends\s+React\.Component/.exec(componentCode)

    const detectedName = nameMatch?.[1] || 'App'
    const needsAlias = detectedName !== 'App' && !/\bconst\s+App\s*=/.test(stripped)
    const preparedCode = needsAlias ? `${stripped}\nconst App = ${detectedName};` : stripped

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>html,body{margin:0;padding:0;background:#ffffff;font-family:system-ui}</style>
</head>
<body>
  <div id="root"></div>
  <script>
    // Show a friendly error message even for transform/parse errors
    window.addEventListener('error', function(e){
      var root=document.getElementById('root');
      if(root){
        root.innerHTML='<div style="padding:40px;text-align:center"><h3 style="color:#FF6600">Preview Error</h3><p>'+ (e && e.message ? e.message : 'Unknown error') +'</p></div>';
      }
    });
  </script>
  <script type="text/babel">
    const {useState,useEffect,useRef,useCallback,useMemo}=React;
    try {
      ${preparedCode}
      const root=ReactDOM.createRoot(document.getElementById('root'));
      root.render(React.createElement(App));
    } catch(e) {
      document.getElementById('root').innerHTML='<div style="padding:40px;text-align:center"><h3 style="color:#FF6600">Preview Error</h3><p>'+(e && e.message ? e.message : 'Unknown error')+'</p></div>';
    }
  </script>
</body>
</html>`

    iframeDoc.open()
    iframeDoc.write(html)
    iframeDoc.close()
  }, [streamedText, generatedFiles, appName])

  return (
    <iframe
      ref={iframeRef}
      className="w-full h-full border-0"
      sandbox="allow-scripts allow-same-origin"
      title="Live Preview"
      style={{ minHeight: '600px' }}
    />
  )
}
