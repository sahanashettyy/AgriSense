'use client'

import { useEffect, useState } from 'react'
import { CloudRain, Clock, Gauge, Loader2, Sparkles, Zap } from 'lucide-react'
import { getSellHoldAdvice, type SellHoldAdvice } from '@/lib/api'
import { useFarm } from '@/lib/farm-context'
import { useLanguage } from '@/lib/language-context'

import { Sell3DAdvisor } from '@/components/agrisense/sell-3d-advisor'

export function SellAdvisor() {
  const { t } = useLanguage()
  const { cropId, regionLabel } = useFarm()
  const [advice, setAdvice] = useState<SellHoldAdvice | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    getSellHoldAdvice({ crop: cropId, region: regionLabel })
      .then((data) => {
        if (!cancelled) setAdvice(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load advice')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [cropId, regionLabel])

  const sellNow = (advice?.recommendation || 'Sell Now').toLowerCase().includes('sell')
  const changePct = advice?.market_snapshot?.change_pct ?? 0
  const rainRisk = advice?.weather_outlook?.rain_risk || 'moderate'
  const rainLabel =
    rainRisk === 'high' ? t('heavyRain') : rainRisk === 'low' ? 'Low rain risk' : 'Moderate rain'
  const summary =
    advice?.reasoning?.join(' ') ||
    t('sellSummary')
  const highlight = sellNow ? 'Sell Now' : 'Hold'

  return (
    <div className="space-y-5">
      <Sell3DAdvisor />
      <div>
        <h1 className="font-heading text-xl font-bold sm:text-2xl">{t('sellTitle')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {cropId} · {regionLabel}
          {advice?.market_snapshot?.live ? ' · Live mandi + weather' : ''}
        </p>
      </div>

      <div className="glass-strong relative overflow-hidden rounded-3xl p-5 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/15">
        <div className="absolute -right-10 -top-10 size-40 rounded-full bg-primary/10 blur-3xl" aria-hidden />

        <div className="relative">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-heading text-base font-bold">
              <Sparkles className="size-5 text-primary" />
              {t('sellTitle')}
            </h2>
          </div>

          {loading ? (
            <div className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Computing live sell / hold advice…
            </div>
          ) : (
            <>
              {error && <p className="mt-3 text-xs text-destructive">{error}</p>}

              <div className="mt-4 flex items-center gap-3">
                <div
                  className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-primary-foreground shadow-lg ${
                    sellNow ? 'bg-primary shadow-primary/20' : 'bg-accent shadow-accent/20'
                  }`}
                >
                  <Zap className="size-6" />
                  <div className="leading-tight">
                    <p className="font-heading text-2xl font-bold">
                      {sellNow ? t('sellNow') : 'HOLD'}
                    </p>
                    <p className="text-xs opacity-80">
                      {t('highConfidence')} · ₹
                      {(advice?.market_snapshot?.current_price ?? 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                <Param
                  icon={<Gauge className="size-4 text-primary" />}
                  label={t('priceMomentum')}
                  value={`${changePct >= 0 ? '+' : ''}${changePct}% ${t('thisWeek')}`}
                />
                <Param
                  icon={<CloudRain className="size-4 text-chart-3" />}
                  label={t('weatherAlert')}
                  value={rainLabel}
                />
                <Param
                  icon={<Clock className="size-4 text-accent" />}
                  label={t('perishability')}
                  value={
                    advice?.weather_outlook?.next_3_day_rainfall_mm != null
                      ? `${advice.weather_outlook.next_3_day_rainfall_mm} mm / 3d`
                      : t('shelfLife')
                  }
                />
              </div>

              <div className="mt-4 rounded-2xl bg-secondary/40 p-4 ring-1 ring-primary/15">
                <p className="text-sm leading-relaxed text-pretty">
                  {summary.includes(highlight) ? (
                    summary.split(highlight).map((part, i, arr) =>
                      i < arr.length - 1 ? (
                        <span key={i}>
                          {part}
                          <span className="font-semibold text-primary">{highlight}</span>
                        </span>
                      ) : (
                        <span key={i}>{part}</span>
                      ),
                    )
                  ) : (
                    summary
                  )}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function Param({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="rounded-2xl bg-background/30 p-3 ring-1 ring-border">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon}
        {label}
      </div>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  )
}
