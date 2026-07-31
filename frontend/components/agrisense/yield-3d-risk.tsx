'use client'

import { useEffect, useRef } from 'react'
import { TrendingDown, ShieldAlert, ShieldCheck } from 'lucide-react'

export function Yield3DRisk() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let time = 0

    const resize = () => {
      if (!canvas.parentElement) return
      canvas.width = canvas.parentElement.clientWidth
      canvas.height = canvas.parentElement.clientHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const render = () => {
      time += 0.025
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const width = canvas.width
      const height = canvas.height
      const centerX = width / 2

      // Draw 3D Risk Matrix Bars
      const barWidth = 65
      const heightUntreated = 110 + Math.sin(time) * 6
      const heightTreated = 40 + Math.sin(time + 1) * 3

      // Untreated Loss Bar (Red/Orange gradient with 3D projection)
      const x1 = centerX - 90
      const y1 = height - 40 - heightUntreated

      ctx.fillStyle = 'rgba(220, 80, 70, 0.4)'
      ctx.fillRect(x1, y1, barWidth, heightUntreated)
      ctx.strokeStyle = 'rgba(220, 80, 70, 0.9)'
      ctx.lineWidth = 2
      ctx.strokeRect(x1, y1, barWidth, heightUntreated)

      // Top 3D cap
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x1 + 14, y1 - 10)
      ctx.lineTo(x1 + barWidth + 14, y1 - 10)
      ctx.lineTo(x1 + barWidth, y1)
      ctx.closePath()
      ctx.fillStyle = 'rgba(240, 100, 90, 0.6)'
      ctx.fill()
      ctx.stroke()

      // Treated Protected Bar (Green gradient with 3D projection)
      const x2 = centerX + 30
      const y2 = height - 40 - heightTreated

      ctx.fillStyle = 'rgba(62, 142, 100, 0.4)'
      ctx.fillRect(x2, y2, barWidth, heightTreated)
      ctx.strokeStyle = 'rgba(62, 142, 100, 0.9)'
      ctx.lineWidth = 2
      ctx.strokeRect(x2, y2, barWidth, heightTreated)

      // Top 3D cap
      ctx.beginPath()
      ctx.moveTo(x2, y2)
      ctx.lineTo(x2 + 14, y2 - 10)
      ctx.lineTo(x2 + barWidth + 14, y2 - 10)
      ctx.lineTo(x2 + barWidth, y2)
      ctx.closePath()
      ctx.fillStyle = 'rgba(80, 170, 120, 0.6)'
      ctx.fill()
      ctx.stroke()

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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/15 px-3 py-1 text-xs font-bold text-destructive ring-1 ring-destructive/25 backdrop-blur-md">
            <TrendingDown className="size-3.5" />
            3D Financial Risk Matrix
          </span>
          <span className="text-xs font-semibold text-muted-foreground">Loss vs Early Action</span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-destructive/30 bg-card/85 p-3 backdrop-blur-md">
            <p className="text-[10px] uppercase font-bold text-destructive flex items-center gap-1">
              <ShieldAlert className="size-3" /> If Untreated
            </p>
            <p className="text-lg font-extrabold text-foreground">-35% Yield Loss</p>
          </div>
          <div className="rounded-2xl border border-primary/30 bg-card/85 p-3 backdrop-blur-md">
            <p className="text-[10px] uppercase font-bold text-primary flex items-center gap-1">
              <ShieldCheck className="size-3" /> With Early Action
            </p>
            <p className="text-lg font-extrabold text-primary">₹6,400 Protected</p>
          </div>
        </div>
      </div>
    </div>
  )
}
