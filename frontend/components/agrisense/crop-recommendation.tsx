'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  Sprout,
  MapPin,
  Layers,
  Calendar,
  Droplets,
  Sparkles,
  ChevronDown,
  TrendingUp,
  Award,
  CheckCircle2,
  Brain,
  Loader2,
  Radio,
} from 'lucide-react'
import {
  REGIONS,
  SOIL_TYPES,
  SEASONS,
  MOISTURE_LEVELS,
  type SoilType,
  type Season,
  type MoistureLevel,
} from '@/lib/agrisense-data'
import {
  getCropRecommendationsLive,
  REGION_LABELS,
  type CropRecResponse,
  type LiveCropRec,
} from '@/lib/api'
import { useLanguage } from '@/lib/language-context'
import { cn } from '@/lib/utils'

export function CropRecommendation() {
  const { locale, t, tNested } = useLanguage()
  const [regionId, setRegionId] = useState(REGIONS[1]?.id || REGIONS[0].id) // Maharashtra default
  const [soil, setSoil] = useState<SoilType | ''>('')
  const [season, setSeason] = useState<Season | ''>('')
  const [moisture, setMoisture] = useState<MoistureLevel | ''>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<CropRecResponse | null>(null)

  const activeRegion = REGIONS.find((r) => r.id === regionId) ?? REGIONS[0]

  const runLive = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getCropRecommendationsLive({
        regionId,
        region: REGION_LABELS[regionId] || activeRegion.label,
        season: season || undefined,
        soil: soil || undefined,
        moisture: moisture || undefined,
      })
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load live recommendations')
    } finally {
      setLoading(false)
    }
  }, [regionId, season, soil, moisture, activeRegion.label])

  useEffect(() => {
    void runLive()
    // intentionally only re-run when region changes; button handles manual refresh
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regionId])

  // Keep UI selectors in sync after first live response (once)
  useEffect(() => {
    if (!result?.context) return
    if (!season && result.context.season) {
      setSeason(result.context.season as Season)
    }
    if (!moisture && result.context.weather?.moisture_level) {
      setMoisture(result.context.weather.moisture_level as MoistureLevel)
    }
    if (!soil && result.context.soil?.effective_category) {
      const cat = result.context.soil.effective_category.toLowerCase()
      if (cat.includes('clay') && !cat.includes('loam')) setSoil('clay')
      else if (cat.includes('sand') && !cat.includes('loam')) setSoil('sandy')
      else if (cat.includes('black')) setSoil('black')
      else if (cat.includes('red')) setSoil('red')
      else setSoil('loamy')
    }
  }, [result, season, moisture, soil])

  const recommendations: LiveCropRec[] = result?.recommendations || []
  const ctx = result?.context

  return (
    <div className="space-y-6">
      <div className="glass rounded-3xl p-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 size-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary ring-1 ring-primary/25">
              <Brain className="size-3.5" />
              Live Soil · Weather · Mandi
            </span>
            <h1 className="font-heading text-2xl font-bold sm:text-3xl tracking-tight flex items-center gap-3">
              <Sprout className="size-7 text-primary" />
              {t('cropRecTitle')}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Recommendations are scored from live SoilGrids soil data, Open-Meteo rainfall/temperature,
              and current mandi prices — not static dummy lists.
            </p>
          </div>
          {result?.live && (
            <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1.5 text-xs font-bold text-primary ring-1 ring-primary/30">
              <Radio className="size-3.5 animate-pulse" />
              LIVE
            </span>
          )}
        </div>
      </div>

      <div className="glass rounded-3xl p-6 space-y-5">
        <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <Layers className="size-4 text-primary" />
          Field Parameters
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SelectField
            icon={<MapPin className="size-4 text-primary" />}
            label={t('selectRegion')}
            value={regionId}
            onChange={setRegionId}
            options={REGIONS.map((r) => ({ value: r.id, label: r.label }))}
          />
          <SelectField
            icon={<Layers className="size-4 text-primary" />}
            label={`${t('selectSoil')}${!soil ? ' (auto)' : ''}`}
            value={soil || 'auto'}
            onChange={(v) => setSoil(v === 'auto' ? '' : (v as SoilType))}
            options={[
              { value: 'auto', label: 'Auto from SoilGrids' },
              ...SOIL_TYPES.map((s) => ({ value: s, label: tNested('soilTypes', s) })),
            ]}
          />
          <SelectField
            icon={<Calendar className="size-4 text-accent" />}
            label={`${t('selectSeason')}${!season ? ' (auto)' : ''}`}
            value={season || 'auto'}
            onChange={(v) => setSeason(v === 'auto' ? '' : (v as Season))}
            options={[
              { value: 'auto', label: 'Auto from calendar' },
              ...SEASONS.map((s) => ({ value: s, label: tNested('seasons', s) })),
            ]}
          />
          <SelectField
            icon={<Droplets className="size-4 text-chart-3" />}
            label={`${t('moistureLevel')}${!moisture ? ' (auto)' : ''}`}
            value={moisture || 'auto'}
            onChange={(v) => setMoisture(v === 'auto' ? '' : (v as MoistureLevel))}
            options={[
              { value: 'auto', label: 'Auto from rainfall' },
              ...MOISTURE_LEVELS.map((m) => ({ value: m, label: tNested('moistureLevels', m) })),
            ]}
          />
        </div>

        {ctx && (
          <div className="grid gap-2 sm:grid-cols-3 text-xs">
            <LiveChip
              label="Soil"
              value={`${ctx.soil.detected_type}${ctx.soil.ph != null ? ` · pH ${ctx.soil.ph}` : ''}`}
              live={ctx.soil.live}
            />
            <LiveChip
              label="Weather"
              value={`${ctx.weather.rain_risk} rain · ${ctx.weather.next_3_day_rainfall_mm ?? '—'} mm / 3d${
                ctx.weather.temp_max_c != null ? ` · ${Math.round(ctx.weather.temp_max_c)}°C` : ''
              }`}
              live={ctx.weather.live}
            />
            <LiveChip
              label="Mandi"
              value={ctx.mandi.live ? `Live · ${ctx.mandi.updated || 'today'}` : 'Unavailable'}
              live={ctx.mandi.live}
            />
          </div>
        )}

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-border/50">
          <p className="text-xs text-muted-foreground">
            Target: <span className="font-semibold text-foreground">{activeRegion.label}</span>
            {ctx?.location?.label ? (
              <>
                {' '}
                · GPS:{' '}
                <span className="font-semibold text-foreground">
                  {ctx.location.latitude.toFixed(2)}, {ctx.location.longitude.toFixed(2)}
                </span>
              </>
            ) : null}
          </p>
          <button
            type="button"
            onClick={() => void runLive()}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 font-heading text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 disabled:opacity-60"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {loading ? 'Scoring live data…' : t('getRecommendations')}
          </button>
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>

      {(loading && !result) || recommendations.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold flex items-center gap-2">
              <Award className="size-5 text-primary" />
              {t('topRecommendations')}
            </h2>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-muted-foreground">
              {loading ? 'Updating…' : `${recommendations.length} live scores`}
            </span>
          </div>

          {loading && !result ? (
            <div className="glass flex items-center justify-center gap-2 rounded-3xl p-12 text-sm text-muted-foreground">
              <Loader2 className="size-5 animate-spin" />
              Pulling SoilGrids + rainfall + mandi prices…
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-3">
              {recommendations.slice(0, 6).map((crop, i) => (
                <div
                  key={crop.id}
                  className={cn(
                    'glass rounded-3xl p-6 transition-all hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden flex flex-col justify-between',
                    i === 0 &&
                      'ring-2 ring-primary/40 bg-gradient-to-b from-primary/5 via-card/50 to-card/50',
                  )}
                >
                  {i === 0 && (
                    <div className="absolute top-0 right-0 rounded-bl-2xl bg-primary px-3 py-1 font-heading text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                      Top Live Match
                    </div>
                  )}

                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-3xl ring-1 ring-primary/25 shadow-inner">
                          {crop.icon}
                        </span>
                        <div>
                          <h3 className="font-heading text-lg font-bold">
                            {locale === 'hi' ? crop.nameHi : crop.name}
                          </h3>
                          <p className="text-xs text-muted-foreground">{crop.profitIndex}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-muted-foreground">{t('suitability')}</span>
                        <span className="text-primary font-bold">{crop.suitability}%</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-secondary/80 p-0.5 ring-1 ring-border">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary/70 via-primary to-accent transition-all duration-700"
                          style={{ width: `${crop.suitability}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl bg-secondary/50 p-2.5 border border-border/60">
                        <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                          {t('expectedYield')}
                        </span>
                        <p className="mt-0.5 font-bold text-foreground">{crop.yieldRange}</p>
                      </div>
                      <div className="rounded-xl bg-secondary/50 p-2.5 border border-border/60">
                        <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                          Water Need
                        </span>
                        <p className="mt-0.5 font-bold text-foreground">{crop.waterReq}</p>
                      </div>
                    </div>

                    <div className="mt-4 rounded-2xl bg-secondary/40 p-3.5 border border-border/50 space-y-1">
                      <p className="text-[11px] font-semibold text-primary flex items-center gap-1.5">
                        <CheckCircle2 className="size-3.5 text-primary" />
                        {t('whyRecommended')}
                      </p>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {locale === 'hi' ? crop.reasonHi : crop.reason}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <TrendingUp className="size-3.5 text-primary" />
                      {crop.mandi_price
                        ? `₹${crop.mandi_price.toLocaleString('en-IN')}/q`
                        : 'Market scored'}
                    </span>
                    <span className="font-semibold text-foreground">
                      {result?.live ? 'Live' : 'Cached'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}

function LiveChip({
  label,
  value,
  live,
}: {
  label: string
  value: string
  live?: boolean
}) {
  return (
    <div className="rounded-xl bg-secondary/40 px-3 py-2 ring-1 ring-border/60">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
        {label} {live ? '· live' : ''}
      </p>
      <p className="mt-0.5 font-semibold text-foreground">{value}</p>
    </div>
  )
}

function SelectField({
  icon,
  label,
  value,
  onChange,
  options,
}: {
  icon: React.ReactNode
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        {icon}
        {label}
      </span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-xl bg-secondary/60 px-3.5 py-2.5 text-sm font-semibold ring-1 ring-border/80 transition-colors hover:bg-secondary/90 focus:outline-none focus:ring-2 focus:ring-primary/40"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} className="bg-card text-foreground">
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
    </label>
  )
}
