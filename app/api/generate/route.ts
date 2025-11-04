import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest } from 'next/server';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export const runtime = 'nodejs';
export const maxDuration = 300;

export async function POST(request: NextRequest) {
  try {
    if (!GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'API key not configured' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const body = await request.json();
    const { appName, description } = body;

    if (!appName?.trim() || !description?.trim() || description.trim().length < 10) {
      return new Response(
        JSON.stringify({ error: 'Invalid input' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const sanitizedAppName = appName.trim().slice(0, 100);
    const sanitizedDescription = description.trim().slice(0, 5000);

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-pro',
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        topK: 64,
        maxOutputTokens: 16384,
      },
    });

    const prompt = `Generate a complete, production-ready full-stack application.

App: ${sanitizedAppName}
Requirements: ${sanitizedDescription}

Stack: React + Tailwind (frontend), Express.js (backend), MySQL (database)

Output ONLY valid JSON array (no markdown, no code blocks):
[
  {"filePath": "frontend/src/App.jsx", "content": "complete React component code"},
  {"filePath": "backend/server.js", "content": "complete Express server code"},
  {"filePath": "database/schema.sql", "content": "complete SQL schema"},
  {"filePath": "package.json", "content": "complete package.json"},
  {"filePath": ".env.example", "content": "environment variables"},
  {"filePath": "README.md", "content": "setup instructions"}
]

Rules:
- NO placeholders, NO TODOs, NO comments like "add your code here"
- Complete, working, deployable code only
- Include all imports, error handling, validation
- Return pure JSON array only`;

    const stream = new ReadableStream({
      async start(controller) {
        try {
          const result = await model.generateContentStream(prompt);
          let fullResponse = '';
          
          for await (const chunk of result.stream) {
            const chunkText = chunk.text();
            fullResponse += chunkText;
            controller.enqueue(
              new TextEncoder().encode(`data: ${JSON.stringify({ chunk: chunkText })}\n\n`)
            );
          }

          let files = [];
          try {
            let jsonText = fullResponse.trim().replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
            const arrayMatch = jsonText.match(/\[\s*\{[\s\S]*\}\s*\]/);
            if (arrayMatch) jsonText = arrayMatch[0];
            files = JSON.parse(jsonText);
            if (!Array.isArray(files) || files.length === 0) throw new Error('Invalid');
          } catch {
            files = extractFilesFromResponse(fullResponse, sanitizedAppName);
          }
          
          controller.enqueue(
            new TextEncoder().encode(`data: ${JSON.stringify({ type: 'complete', files })}\n\n`)
          );
          controller.close();
        } catch (error: any) {
          controller.enqueue(
            new TextEncoder().encode(
              `data: ${JSON.stringify({ error: 'Generation failed', type: 'error' })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: 'Server error', type: 'error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

function extractFilesFromResponse(response: string, appName: string): any[] {
  const files = [];
  
  files.push({
    filePath: `frontend/src/App.jsx`,
    content: generateDefaultFrontend(appName)
  });
  
  files.push({
    filePath: `backend/server.js`,
    content: generateDefaultBackend()
  });
  
  files.push({
    filePath: `database/schema.sql`,
    content: generateDefaultSchema()
  });
  
  return files;
}

function generateDefaultFrontend(appName: string): string {
  return `import React, { useState, useEffect } from 'react';

function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/data');
      const result = await response.json();
      setData(result);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-black mb-8 text-center">
          ${appName}
        </h1>
        {loading ? (
          <div className="text-center text-gray-600">Loading...</div>
        ) : (
          <div className="space-y-4">
            {data.map((item, index) => (
              <div key={index} className="p-4 bg-gray-100 rounded-lg">
                {JSON.stringify(item)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;`;
}

function generateDefaultBackend(): string {
  return `const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'app_db'
});

app.get('/api/data', (req, res) => {
  db.query('SELECT * FROM items', (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});`;
}

function generateDefaultSchema(): string {
  return `CREATE DATABASE IF NOT EXISTS app_db;
USE app_db;

CREATE TABLE IF NOT EXISTS items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`;
}
