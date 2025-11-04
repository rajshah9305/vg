import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'RAJ AI - NLP-to-App Generator | Transform Ideas Into Complete Applications',
  description: 'Generate complete, production-ready full-stack applications from natural language descriptions. Powered by Google Gemini AI.',
  keywords: ['AI', 'code generation', 'NLP', 'app generator', 'no-code', 'React', 'Next.js', 'Gemini AI'],
  authors: [{ name: 'RAJ AI' }],
  creator: 'RAJ AI',
  openGraph: {
    title: 'RAJ AI - NLP-to-App Generator',
    description: 'Transform your ideas into complete, production-ready applications',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
