'use client'

import GenerationInterface from '@/components/GenerationInterface'

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      {/* Hero Section with Animated Background */}
      <div className="hero-gradient relative py-16 mb-12">
        <div className="floating-orb floating-orb-1"></div>
        <div className="floating-orb floating-orb-2"></div>
        <div className="floating-orb floating-orb-3"></div>
        <div className="container mx-auto px-4 relative z-10">
          <header className="text-center">
            <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-lg">
              <span className="text-[#FF6600] drop-shadow-md">RAJ</span> AI
            </h1>
            <p className="text-xl text-white drop-shadow-md">
              Transform Your Ideas Into Complete, Production-Ready Applications
            </p>
          </header>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <GenerationInterface />
      </div>
    </main>
  )
}
