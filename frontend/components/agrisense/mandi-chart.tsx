'use client'

import { useEffect, useMemo, useState } from 'react'
import { IndianRupee, LineChart, Loader2, TrendingUp, TrendingDown } from 'lucide-react'
import { CROPS, type PricePoint } from '@/lib/agrisense-data'
import { getMarketTrends, type MarketTrend } from '@/lib/api'
import { useFarm } from '@/lib/farm-context'
import { useLanguage } from '@/lib/language-context'
import { cn } from '@/lib/utils'

import { Mandi3DWave } from '@/components/agrisense/mandi-3d-wave'

const W = 720
const H = 240
const PAD = { top: 20, right: 16, bottom: 26, left: 16 }

function toSeries(trend: MarketTrend | null, cropId: string): PricePoint[] {
  if (!trend?.history?.length) {
    // Minimal fallback so chart never crashes
    const base = CROPS.find((c) => c.id === cropId)?.current ?? 2000
    return Array.from({ length: 8 }, (_, i) => ({
      day: i - 5,
      label: `W${i + 1}`,
      price: base + (i - 4) * 20,
      predicted: i > 5,
    }))
  }

  const hist = trend.history.map((h, i) => ({
    day: i - (trend.history.length - 1),
    label: h.date.slice(5),
    price: h.price,
    predicted: false,
  }))

  const last = hist[hist.length - 1].price
  const drift = (trend.change_pct || 0) / 100
  const pred = [1, 2, 3].map((d) => ({
    day: d,
    label: `+${d}w`,
    price: Math.round(last * (1 + drift * d * 0.35)),
    predicted: true,
  }))

  return [...hist, ...pred]
}

export function MandiChart() {
  const { t } = useLanguage()
  const { regionLabel, cropId, setCropId } = useFarm()
  const [hover, setHover] = useState<number | null>(null)
  const [trend, setTrend] = useState<MarketTrend | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    getMarketTrends(cropId, regionLabel)
      .then((data) => {
        if (!cancelled) setTrend(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load mandi prices')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [cropId, regionLabel])

  const cropMeta = CROPS.find((c) => c.id === cropId) ?? CROPS[0]
  const current = trend?.current_mandi_price ?? cropMeta.current
  const trendPct = trend?.change_pct ?? cropMeta.trendPct
  const series = useMemo(() => toSeries(trend, cropId), [trend, cropId])

  const { histPath, histArea, predPath, points, splitX } = useMemo(
    () => buildPaths(series),
    [series],
  )

  const active = hover !== null ? points[hover] : null
  const positive = trendPct >= 0

  return (
    <div className="space-y-5">
      <Mandi3DWave />
      <div>
        <h1 className="font-heading text-xl font-bold sm:text-2xl">{t('mandiTitle')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('mandiSubtitle')} · {regionLabel}
          {trend?.live ? ' · Live' : ''}
        </p>
      </div>

      <div className="glass rounded-3xl p-5 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-heading text-base font-bold">
              <LineChart className="size-5 text-primary" />
              {t('mandiTitle')}
            </h2>
          </div>
          <div className="flex gap-1 rounded-xl bg-secondary/50 p-1">
            {CROPS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCropId(c.id)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                  c.id === cropId
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading live mandi prices…
          </div>
        ) : (
          <>
            {error && (
              <p className="mt-3 text-xs text-destructive">
                {error} — showing available data.
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <div>
                <p className="text-xs text-muted-foreground">{t('currentPrice')}</p>
                <p className="flex items-center font-heading text-2xl font-bold">
                  <IndianRupee className="size-5" />
                  {current.toLocaleString('en-IN')}
                  <span className="ml-1 text-sm font-normal text-muted-foreground">
                    {t('perQuintal')}
                  </span>
                </p>
              </div>
              <span
                className={cn(
                  'flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1',
                  positive
                    ? 'bg-primary/15 text-primary ring-primary/25'
                    : 'bg-destructive/15 text-destructive ring-destructive/25',
                )}
              >
                {positive ? (
                  <TrendingUp className="size-3.5" />
                ) : (
                  <TrendingDown className="size-3.5" />
                )}
                {positive ? '+' : ''}
                {trendPct}% {t('expected7d')}
              </span>
              {trend?.source && (
                <span className="text-[11px] text-muted-foreground">Source: {trend.source}</span>
              )}
            </div>

            <div className="mt-4">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full"
                role="img"
                aria-label={`${cropMeta.label} price trend chart`}
                onMouseLeave={() => setHover(null)}
              >
                <defs>
                  <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {[0.25, 0.5, 0.75].map((g) => (
                  <line
                    key={g}
                    x1={PAD.left}
                    x2={W - PAD.right}
                    y1={PAD.top + g * (H - PAD.top - PAD.bottom)}
                    y2={PAD.top + g * (H - PAD.top - PAD.bottom)}
                    stroke="oklch(0.55 0.08 155 / 0.12)"
                    strokeDasharray="4 6"
                  />
                ))}

                <rect
                  x={splitX}
                  y={PAD.top}
                  width={W - PAD.right - splitX}
                  height={H - PAD.top - PAD.bottom}
                  fill="var(--accent)"
                  opacity="0.06"
                />
                <line
                  x1={splitX}
                  x2={splitX}
                  y1={PAD.top}
                  y2={H - PAD.bottom}
                  stroke="var(--accent)"
                  strokeOpacity="0.4"
                  strokeDasharray="3 4"
                />
                <text
                  x={splitX + 6}
                  y={PAD.top + 12}
                  fill="var(--accent)"
                  fontSize="10"
                  fontWeight="600"
                >
                  {t('forecast')}
                </text>

                <path d={histArea} fill="url(#areaFill)" />
                <path
                  d={histPath}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={predPath}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.5"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {points.map((p, i) => (
                  <rect
                    key={i}
                    x={p.x - (W - PAD.left - PAD.right) / points.length / 2}
                    y={PAD.top}
                    width={(W - PAD.left - PAD.right) / points.length}
                    height={H - PAD.top - PAD.bottom}
                    fill="transparent"
                    onMouseEnter={() => setHover(i)}
                  />
                ))}

                {active && (
                  <g>
                    <line
                      x1={active.x}
                      x2={active.x}
                      y1={PAD.top}
                      y2={H - PAD.bottom}
                      stroke="var(--foreground)"
                      strokeOpacity="0.2"
                    />
                    <circle
                      cx={active.x}
                      cy={active.y}
                      r="5"
                      fill={active.predicted ? 'var(--accent)' : 'var(--primary)'}
                      stroke="var(--background)"
                      strokeWidth="2"
                    />
                  </g>
                )}
              </svg>

              <div className="mt-2 flex h-9 items-center justify-center">
                {active ? (
                  <div className="glass-strong inline-flex items-center gap-3 rounded-full px-4 py-1.5 text-xs">
                    <span className="font-medium text-muted-foreground">
                      {active.predicted ? t('predicted') : t('historical')} · {active.label}
                    </span>
                    <span className="flex items-center font-heading font-bold">
                      <IndianRupee className="size-3" />
                      {active.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">{t('hoverChart')}</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function buildPaths(series: PricePoint[]) {
  const min = Math.min(...series.map((p) => p.price))
  const max = Math.max(...series.map((p) => p.price))
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom

  const points = series.map((p, i) => {
    const x = PAD.left + (i / (series.length - 1)) * innerW
    const y = PAD.top + innerH - ((p.price - min) / (max - min || 1)) * innerH
    return { ...p, x, y }
  })

  const splitIndex = series.findIndex((p) => p.predicted)
  const splitX = points[splitIndex]?.x ?? points[points.length - 1].x

  const hist = points.filter((p) => !p.predicted)
  const pred = points.slice(Math.max(0, splitIndex - 1))

  const toLine = (pts: typeof points) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')

  const histPath = toLine(hist)
  const predPath = toLine(pred)
  const histArea = `${histPath} L ${hist[hist.length - 1].x.toFixed(1)} ${H - PAD.bottom} L ${hist[0].x.toFixed(1)} ${H - PAD.bottom} Z`

  return { histPath, histArea, predPath, points, splitX }
}
