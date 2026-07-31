'use client'

import { useEffect, useRef } from 'react'
import { Scan, Droplets, Thermometer, ShieldCheck } from 'lucide-react'

export function Field3DTwin() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let scanY = 0

    const resize = () => {
      if (!canvas.parentElement) return
      canvas.width = canvas.parentElement.clientWidth
      canvas.height = canvas.parentElement.clientHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const render = () => {
      scanY = (scanY + 1.2) % (canvas.height || 300)
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const width = canvas.width
      const height = canvas.height
      const centerX = width / 2
      const centerY = height / 2

      // Draw 3D Isometric Field Block Ground Grid
      const cols = 12
      const rows = 12
      const size = 22

      ctx.save()
      ctx.translate(centerX, centerY - 20)

      // Isometric transformation
      ctx.transform(1, 0.5, -1, 0.5, 0, 0)

      // Draw soil block grid
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = (i - cols / 2) * size
          const y = (j - rows / 2) * size

          ctx.strokeStyle = 'rgba(62, 142, 100, 0.25)'
          ctx.lineWidth = 1
          ctx.strokeRect(x, y, size, size)

          // Color specific healthy/warning grid tiles
          if ((i + j) % 3 === 0) {
            ctx.fillStyle = 'rgba(62, 142, 100, 0.12)'
            ctx.fillRect(x, y, size, size)
          } else if (i === 4 && j === 7) {
            ctx.fillStyle = 'rgba(196, 164, 85, 0.25)'
            ctx.fillRect(x, y, size, size)
          }
        }
      }

      ctx.restore()

      // Draw 3D Scanning Line
      ctx.strokeStyle = 'rgba(62, 142, 100, 0.8)'
      ctx.lineWidth = 2
      ctx.shadowColor = 'rgba(62, 142, 100, 0.6)'
      ctx.shadowBlur = 12
      ctx.beginPath()
      ctx.moveTo(30, scanY)
      ctx.lineTo(width - 30, scanY)
      ctx.stroke()
      ctx.shadowBlur = 0

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <div className="glass relative h-64 w-full overflow-hidden rounded-3xl border border-primary/30 p-4 sm:h-72">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Floating 3D Telemetry Overlay */}
      <div className="relative z-10 flex h-full flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary ring-1 ring-primary/25 backdrop-blur-md">
            <Scan className="size-3.5" />
            3D Digital Twin Live Scan
          </span>
          <span className="text-[11px] font-semibold text-muted-foreground">Field 4B Plot</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-primary/20 bg-card/80 p-2.5 backdrop-blur-md">
            <Droplets className="size-4 text-chart-3" />
            <p className="mt-1 text-[10px] uppercase font-bold text-muted-foreground">Soil Moisture</p>
            <p className="text-sm font-extrabold text-foreground">78%</p>
          </div>
          <div className="rounded-2xl border border-accent/20 bg-card/80 p-2.5 backdrop-blur-md">
            <Thermometer className="size-4 text-accent" />
            <p className="mt-1 text-[10px] uppercase font-bold text-muted-foreground">Soil Temp</p>
            <p className="text-sm font-extrabold text-foreground">24°C</p>
          </div>
          <div className="rounded-2xl border border-primary/20 bg-card/80 p-2.5 backdrop-blur-md">
            <ShieldCheck className="size-4 text-primary" />
            <p className="mt-1 text-[10px] uppercase font-bold text-muted-foreground">Canopy Health</p>
            <p className="text-sm font-extrabold text-foreground">Good</p>
          </div>
        </div>
      </div>
    </div>
  )
}
