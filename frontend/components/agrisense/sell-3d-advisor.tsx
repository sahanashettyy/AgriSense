'use client'

import { useEffect, useRef } from 'react'
import { Sparkles, Clock, CloudRain, CheckCircle2 } from 'lucide-react'

export function Sell3DAdvisor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let angle = 0

    const resize = () => {
      if (!canvas.parentElement) return
      canvas.width = canvas.parentElement.clientWidth
      canvas.height = canvas.parentElement.clientHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const render = () => {
      angle += 0.015
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const width = canvas.width
      const height = canvas.height
      const centerX = width / 2
      const centerY = height / 2

      // Draw 3D Rotating Timing Dial
      const radius = 68
      const points = 24

      ctx.save()
      ctx.translate(centerX, centerY - 10)

      for (let i = 0; i < points; i++) {
        const theta = (i / points) * 2 * Math.PI + angle
        const x = radius * Math.cos(theta)
        const y = (radius * 0.45) * Math.sin(theta)
        const alpha = 0.2 + (y + radius * 0.45) / (radius * 0.9) * 0.8

        ctx.beginPath()
        ctx.arc(x, y, i % 3 === 0 ? 3.5 : 2, 0, Math.PI * 2)
        ctx.fillStyle = i < 8 ? `rgba(62, 142, 100, ${alpha})` : `rgba(196, 164, 85, ${alpha})`
        ctx.fill()
      }

      // Draw center SELL NOW 3D glow core
      ctx.beginPath()
      ctx.arc(0, 0, 38, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(62, 142, 100, 0.25)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(62, 142, 100, 0.8)'
      ctx.lineWidth = 2
      ctx.stroke()

      ctx.restore()

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <div className="glass relative h-56 w-full overflow-hidden rounded-3xl border border-primary/30 p-5 sm:h-64">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      <div className="relative z-10 flex h-full flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary ring-1 ring-primary/25 backdrop-blur-md">
            <Sparkles className="size-3.5" />
            3D Sell / Hold Decision Matrix
          </span>
          <span className="rounded-full bg-primary px-3 py-1 font-heading text-xs font-bold uppercase tracking-wider text-primary-foreground shadow-md">
            SELL NOW
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-primary/20 bg-card/85 p-2.5 backdrop-blur-md">
            <p className="text-[10px] uppercase font-bold text-primary flex items-center gap-1">
              <CheckCircle2 className="size-3" /> Price Window
            </p>
            <p className="text-xs font-bold text-foreground">Weekly Peak (₹2,400)</p>
          </div>
          <div className="rounded-2xl border border-accent/20 bg-card/85 p-2.5 backdrop-blur-md">
            <p className="text-[10px] uppercase font-bold text-accent flex items-center gap-1">
              <CloudRain className="size-3" /> Weather Alert
            </p>
            <p className="text-xs font-bold text-foreground">Rain in 48 hrs</p>
          </div>
          <div className="rounded-2xl border border-primary/20 bg-card/85 p-2.5 backdrop-blur-md">
            <p className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
              <Clock className="size-3" /> Shelf Life
            </p>
            <p className="text-xs font-bold text-foreground">4 Days Remaining</p>
          </div>
        </div>
      </div>
    </div>
  )
}
