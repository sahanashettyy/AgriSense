'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  CloudRain,
  IndianRupee,
  LineChart,
  Loader2,
  Radio,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Zap,
  Store,
} from 'lucide-react'
import { CROPS, type PricePoint } from '@/lib/agrisense-data'
import {
  getMarketTrends,
  getSellHoldAdvice,
  getFieldContext,
  type MarketTrend,
  type SellHoldAdvice,
  type FieldContext,
} from '@/lib/api'
import { useFarm } from '@/lib/farm-context'
import { useLanguage } from '@/lib/language-context'
import { cn } from '@/lib/utils'
import { SellBuyersModal } from '@/components/agrisense/sell-buyers-modal'

const W = 640
const H = 180
const PAD = { top: 16, right: 12, bottom: 22, left: 12 }

/** Assumed marketable quantity (quintals) for risk ₹ estimate */
const ASSUMED_QTY = 12

export function MarketDecisionHub() {
  const { t } = useLanguage()
  const { cropId, setCropId, regionLabel } = useFarm()
  const [trend, setTrend] = useState<MarketTrend | null>(null)
  const [advice, setAdvice] = useState<SellHoldAdvice | null>(null)
  const [field, setField] = useState<FieldContext | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [buyersOpen, setBuyersOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    Promise.all([
      getMarketTrends(cropId, regionLabel),
      getSellHoldAdvice({ crop: cropId, region: regionLabel }),
      getFieldContext(regionLabel).catch(() => null),
    ])
      .then(([market, sell, weather]) => {
        if (cancelled) return
        setTrend(market)
        setAdvice(sell)
        setField(weather)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load live market data')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [cropId, regionLabel])

  const price = trend?.current_mandi_price ?? CROPS.find((c) => c.id === cropId)?.current ?? 0
  const changePct = trend?.change_pct ?? 0
  const sellNow = (advice?.recommendation || '').toLowerCase().includes('sell')
  const rainRisk = advice?.weather_outlook?.rain_risk || field?.rainfall?.rain_risk || 'moderate'

  // Yield risk rises with disease-prone wet weather + soft prices
  const yieldImpact = useMemo(() => {
    let impact = 8
    if (rainRisk === 'high') impact += 10
    else if (rainRisk === 'moderate') impact += 5
    if (changePct < -5) impact += 6
    else if (changePct < 0) impact += 3
    if (trend?.trend_direction === 'down') impact += 4
    return Math.min(35, Math.max(5, impact))
  }, [rainRisk, changePct, trend?.trend_direction])

  const atRisk = Math.round(price * ASSUMED_QTY * (yieldImpact / 100))
  const protectedAmt = Math.round(price * ASSUMED_QTY - atRisk)

  const available =
    Boolean(trend?.live) && Number.isFinite(price) && price > 0
  const availabilityLabel = available
    ? `Live trading · ${trend?.major_states?.slice(0, 2).join(', ') || regionLabel}`
    : 'Price feed unavailable — using fallback'

  const series = useMemo(() => toSeries(trend, cropId), [trend, cropId])
  const { histPath, histArea, predPath, points, splitX } = useMemo(
    () => buildPaths(series),
    [series],
  )
  const active = hover !== null ? points[hover] : null
  const positive = changePct >= 0

  return (
    <div className="space-y-5">
      <div className="glass rounded-3xl p-5 relative overflow-hidden">
        <div className="absolute right-0 top-0 size-48 bg-primary/10 rounded-full blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary ring-1 ring-primary/25">
              <Radio className="size-3.5 animate-pulse" />
              Live Mandi · Weather · Decision
            </span>
            <h1 className="mt-2 font-heading text-2xl font-bold sm:text-3xl">
              Market Decision Hub
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Mandi prices, yield risk, and sell/hold advice in one place for {regionLabel}.
            </p>
          </div>
          {(trend?.live || advice?.market_snapshot?.live) && (
            <span className="rounded-full bg-primary/20 px-3 py-1.5 text-xs font-bold text-primary ring-1 ring-primary/30">
              LIVE
            </span>
          )}
        </div>

        <div className="relative mt-4 flex flex-wrap gap-1 rounded-xl bg-secondary/50 p-1">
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
        <div className="glass flex items-center justify-center gap-2 rounded-3xl p-16 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Loading live mandi prices & advice…
        </div>
      ) : (
        <>
          {error && (
            <p className="rounded-xl bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>
          )}

          {/* Row 1: Price + Availability + Sell decision */}
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="glass rounded-3xl p-5 lg:col-span-1">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <IndianRupee className="size-3.5 text-primary" />
                Current Mandi Price
              </p>
              <p className="mt-2 flex items-center font-heading text-3xl font-bold">
                <IndianRupee className="size-6" />
                {price.toLocaleString('en-IN')}
                <span className="ml-1 text-sm font-normal text-muted-foreground">/quintal</span>
              </p>
              <span
                className={cn(
                  'mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1',
                  positive
                    ? 'bg-primary/15 text-primary ring-primary/25'
                    : 'bg-destructive/15 text-destructive ring-destructive/25',
                )}
              >
                {positive ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
                {positive ? '+' : ''}
                {changePct}% recent move
              </span>
              {trend?.msp != null && (
                <p className="mt-2 text-xs text-muted-foreground">
                  MSP reference: ₹{Number(trend.msp).toLocaleString('en-IN')}
                </p>
              )}
            </div>

            <div className="glass rounded-3xl p-5">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Store className="size-3.5 text-primary" />
                Availability
              </p>
              <p className="mt-2 font-heading text-xl font-bold">
                {available ? 'Available in market' : 'Limited / offline feed'}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{availabilityLabel}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                Source: {trend?.source || 'fallback'}
                {trend?.updated ? ` · Updated ${trend.updated}` : ''}
              </p>
            </div>

            <div className="glass-strong relative overflow-hidden rounded-3xl p-5">
              <div className="absolute -right-8 -top-8 size-28 rounded-full bg-primary/15 blur-2xl" />
              <p className="relative flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Sparkles className="size-3.5 text-primary" />
                Sell / Hold
              </p>
              <button
                type="button"
                onClick={() => setBuyersOpen(true)}
                className={cn(
                  'relative mt-3 inline-flex w-full items-center gap-2 rounded-2xl px-4 py-3 text-left text-primary-foreground shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.99]',
                  sellNow ? 'bg-primary shadow-primary/20' : 'bg-accent shadow-accent/20',
                )}
              >
                <Zap className="size-5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-xl font-bold">
                    {sellNow ? t('sellNow') : 'HOLD'}
                  </p>
                  <p className="text-[11px] opacity-80">
                    ₹{(advice?.market_snapshot?.current_price ?? price).toLocaleString('en-IN')} ·{' '}
                    {rainRisk} rain risk
                  </p>
                </div>
                <span className="shrink-0 rounded-lg bg-white/20 px-2 py-1 text-[10px] font-bold uppercase tracking-wide">
                  View buyers
                </span>
              </button>
              <p className="relative mt-3 text-xs leading-relaxed text-muted-foreground">
                {(advice?.reasoning || []).slice(0, 2).join(' ') ||
                  'Waiting for live sell/hold signal.'}
                {' '}
                Tap above to see customers & corporations ready to buy.
              </p>
            </div>
          </div>

          {/* Row 2: Chart + Yield risk */}
          <div className="grid gap-4 lg:grid-cols-5">
            <div className="glass rounded-3xl p-5 lg:col-span-3">
              <h2 className="flex items-center gap-2 font-heading text-base font-bold">
                <LineChart className="size-5 text-primary" />
                {t('mandiTitle')}
              </h2>
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="mt-3 w-full"
                role="img"
                aria-label="Mandi price trend"
                onMouseLeave={() => setHover(null)}
              >
                <defs>
                  <linearGradient id="hubArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <rect
                  x={splitX}
                  y={PAD.top}
                  width={W - PAD.right - splitX}
                  height={H - PAD.top - PAD.bottom}
                  fill="var(--accent)"
                  opacity="0.06"
                />
                <path d={histArea} fill="url(#hubArea)" />
                <path
                  d={histPath}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d={predPath}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.5"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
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
                  <circle
                    cx={active.x}
                    cy={active.y}
                    r="5"
                    fill={active.predicted ? 'var(--accent)' : 'var(--primary)'}
                    stroke="var(--background)"
                    strokeWidth="2"
                  />
                )}
              </svg>
              <div className="mt-1 flex h-8 items-center justify-center text-xs text-muted-foreground">
                {active ? (
                  <span className="font-semibold text-foreground">
                    {active.label}: ₹{active.price.toLocaleString('en-IN')}
                    {active.predicted ? ' (forecast)' : ''}
                  </span>
                ) : (
                  'Hover chart for weekly prices'
                )}
              </div>
            </div>

            <div className="glass rounded-3xl p-5 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-heading text-base font-bold">
                  <TrendingDown className="size-5 text-accent" />
                  Yield & Risk
                </h2>
                <span className="flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-semibold text-accent ring-1 ring-accent/25">
                  <AlertTriangle className="size-3.5" />
                  {yieldImpact >= 18 ? t('actionNeeded') : 'Monitor'}
                </span>
              </div>

              <div className="mt-4">
                <div className="mb-2 flex items-end justify-between">
                  <p className="text-sm text-muted-foreground">{t('yieldImpact')}</p>
                  <span className="font-heading text-2xl font-bold text-accent">{yieldImpact}%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-secondary/60">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary via-accent to-destructive"
                    style={{ width: `${Math.min(100, yieldImpact * 3)}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  Based on live rain risk ({rainRisk}) + price momentum, for ~{ASSUMED_QTY}q stock.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-destructive/10 p-3 ring-1 ring-destructive/20">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <TrendingDown className="size-3.5 text-destructive" />
                    {t('atRisk')}
                  </p>
                  <p className="mt-1 flex items-center font-heading text-lg font-bold text-destructive">
                    <IndianRupee className="size-3.5" />
                    {atRisk.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="rounded-2xl bg-primary/10 p-3 ring-1 ring-primary/20">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ShieldCheck className="size-3.5 text-primary" />
                    {t('protected')}
                  </p>
                  <p className="mt-1 flex items-center font-heading text-lg font-bold text-primary">
                    <IndianRupee className="size-3.5" />
                    {protectedAmt.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-2xl bg-secondary/40 p-3 text-xs text-muted-foreground">
                <CloudRain className="mt-0.5 size-4 shrink-0 text-chart-3" />
                <span>
                  {advice?.weather_outlook?.summary ||
                    field?.rainfall?.summary ||
                    'Weather outlook loading…'}
                  {field?.rainfall?.next_3_day_rainfall_mm != null
                    ? ` (~${field.rainfall.next_3_day_rainfall_mm} mm / 3d)`
                    : ''}
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      <SellBuyersModal
        open={buyersOpen}
        onClose={() => setBuyersOpen(false)}
        cropId={cropId}
        cropLabel={CROPS.find((c) => c.id === cropId)?.label || cropId}
        regionLabel={regionLabel}
        mandiPrice={price}
      />
    </div>
  )
}

function toSeries(trend: MarketTrend | null, cropId: string): PricePoint[] {
  if (!trend?.history?.length) {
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
