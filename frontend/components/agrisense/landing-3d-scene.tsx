'use client'

import { useState } from 'react'
import { Leaf, Droplets, Sun, Layers, ShieldCheck, Sparkles, Brain, ArrowUpRight } from 'lucide-react'

export function Landing3DScene() {
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2)
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2)
    setMouseOffset({ x: x * 8, y: y * 8 })
  }

  const handleMouseLeave = () => {
    setMouseOffset({ x: 0, y: 0 })
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${-mouseOffset.y * 0.8}deg) rotateY(${mouseOffset.x * 0.8}deg)`,
        transition: 'transform 0.2s cubic-bezier(0.2, 0, 0.2, 1)',
      }}
      className="relative my-8 w-full max-w-2xl overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-b from-card/90 via-card/60 to-card/90 p-8 shadow-2xl backdrop-blur-2xl transition-all duration-300 hover:border-primary/40 hover:shadow-primary/10"
    >
      {/* Background ambient lighting glows */}
      <div className="pointer-events-none absolute -left-20 -top-20 size-60 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-20 size-60 rounded-full bg-accent/15 blur-3xl" />

      {/* Central Interactive Core Visual */}
      <div className="relative z-10 flex flex-col items-center justify-center py-4">
        {/* Breathing Halo Rings */}
        <div className="relative flex items-center justify-center">
          <div className="animate-ping absolute size-36 rounded-full bg-primary/10 duration-1000 sm:size-44" />
          <div className="animate-spin-slow absolute size-32 rounded-full border border-dashed border-primary/30 sm:size-40" />

          {/* Glowing Central Leaf Emblem */}
          <div className="relative grid size-24 place-items-center rounded-3xl bg-gradient-to-br from-primary/30 via-primary/15 to-accent/10 shadow-2xl ring-1 ring-primary/40 sm:size-28">
            <Leaf className="size-12 text-primary animate-pulse sm:size-14" strokeWidth={1.5} />
            <div className="absolute inset-0 rounded-3xl bg-primary/20 blur-xl" />
          </div>
        </div>

        {/* Core Tagline */}
        <div className="mt-5 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3.5 py-1 text-xs font-bold text-primary ring-1 ring-primary/25 shadow-sm">
            <Brain className="size-3.5" />
            Regional AI Intelligence Core
          </span>
          <p className="mt-1.5 font-heading text-sm font-semibold text-foreground">
            Soil • Moisture • Season • Regional Crop Engine
          </p>
        </div>

        {/* Sleek Intelligence Telemetry Grid */}
        <div className="mt-6 grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-primary/20 bg-secondary/40 p-3 text-left transition-colors hover:bg-secondary/70">
            <div className="flex items-center gap-1.5 text-chart-3">
              <Droplets className="size-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Moisture</span>
            </div>
            <p className="mt-1 text-sm font-extrabold text-foreground">78% Optimal</p>
          </div>

          <div className="rounded-2xl border border-accent/20 bg-secondary/40 p-3 text-left transition-colors hover:bg-secondary/70">
            <div className="flex items-center gap-1.5 text-accent">
              <Sun className="size-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Season</span>
            </div>
            <p className="mt-1 text-sm font-extrabold text-foreground">Rabi Active</p>
          </div>

          <div className="rounded-2xl border border-primary/20 bg-secondary/40 p-3 text-left transition-colors hover:bg-secondary/70">
            <div className="flex items-center gap-1.5 text-primary">
              <Layers className="size-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Soil Profile</span>
            </div>
            <p className="mt-1 text-sm font-extrabold text-foreground">Loamy-Regur</p>
          </div>

          <div className="rounded-2xl border border-primary/20 bg-secondary/40 p-3 text-left transition-colors hover:bg-secondary/70">
            <div className="flex items-center gap-1.5 text-primary">
              <ShieldCheck className="size-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">AI Fit</span>
            </div>
            <p className="mt-1 text-sm font-extrabold text-foreground flex items-center gap-1">
              98% Score <ArrowUpRight className="size-3" />
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
