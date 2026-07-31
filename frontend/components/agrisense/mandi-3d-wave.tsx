'use client'

import { useEffect, useRef } from 'react'
import { TrendingUp, LineChart, ArrowUpRight } from 'lucide-react'

export function Mandi3DWave() {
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
      time += 0.02
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const width = canvas.width
      const height = canvas.height
      const points = 30

      // Draw 3D volumetric wave ribbon
      for (let layer = 0; layer < 5; layer++) {
        const offsetZ = layer * 12
        const alpha = 0.15 + (5 - layer) * 0.12

        ctx.beginPath()
        for (let i = 0; i <= points; i++) {
          const x = (i / points) * width
          const wave = Math.sin(i * 0.35 + time + layer * 0.2) * 22 + Math.cos(i * 0.2 - time) * 12
          const y = height * 0.55 - wave - offsetZ * 1.5

          if (i === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        }

        ctx.lineTo(width, height)
        ctx.lineTo(0, height)
        ctx.closePath()

        ctx.fillStyle = layer === 0 ? 'rgba(62, 142, 100, 0.25)' : `rgba(46, 111, 78, ${alpha * 0.4})`
        ctx.fill()

        ctx.strokeStyle = layer === 0 ? 'rgba(62, 142, 100, 0.85)' : `rgba(196, 164, 85, ${alpha * 0.5})`
        ctx.lineWidth = layer === 0 ? 2.5 : 1
        ctx.stroke()
      }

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
            <LineChart className="size-3.5" />
            3D Mandi Volumetric Price Model
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
            <TrendingUp className="size-3.5" />
            +12% Trend
          </span>
        </div>

        <div className="flex items-end justify-between">
          <div className="rounded-2xl border border-primary/20 bg-card/85 p-3 backdrop-blur-md">
            <p className="text-[10px] uppercase font-bold text-muted-foreground">Current Mandi Price</p>
            <p className="text-xl font-extrabold text-foreground">₹2,400 <span className="text-xs font-normal text-muted-foreground">/quintal</span></p>
          </div>
          <div className="rounded-2xl border border-accent/30 bg-card/85 p-3 backdrop-blur-md text-right">
            <p className="text-[10px] uppercase font-bold text-accent flex items-center gap-1 justify-end">
              7-Day Forecast <ArrowUpRight className="size-3" />
            </p>
            <p className="text-xl font-extrabold text-accent">₹2,480 <span className="text-xs font-normal text-muted-foreground">/quintal</span></p>
          </div>
        </div>
      </div>
    </div>
  )
}
