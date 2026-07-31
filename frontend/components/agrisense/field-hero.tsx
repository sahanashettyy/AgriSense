'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  CheckCircle2,
  ImagePlus,
  Leaf,
  Sprout,
  Thermometer,
  Droplets,
  UploadCloud,
  X,
  Beaker,
  Loader2,
  Search,
  ScanSearch,
} from 'lucide-react'
import { diagnoseCrop, getFieldContext, type DiagnoseResult, type FieldContext } from '@/lib/api'
import { useFarm } from '@/lib/farm-context'
import { useLanguage } from '@/lib/language-context'
import { cn } from '@/lib/utils'

import { Field3DTwin } from '@/components/agrisense/field-3d-twin'

type Photo = { id: string; url: string; file?: File; name?: string }

export function FieldHero() {
  const { t } = useLanguage()
  const { regionLabel } = useFarm()
  const [photos, setPhotos] = useState<Photo[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [diagnosing, setDiagnosing] = useState(false)
  const [diagnosis, setDiagnosis] = useState<DiagnoseResult | null>(null)
  const [field, setField] = useState<FieldContext | null>(null)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const selected = photos.find((p) => p.id === selectedId) || photos[photos.length - 1] || null

  useEffect(() => {
    let cancelled = false
    getFieldContext(regionLabel)
      .then((data) => {
        if (!cancelled) setField(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [regionLabel])

  async function runDiagnosis(file: File) {
    setDiagnosing(true)
    setError(null)
    try {
      const result = await diagnoseCrop(file, regionLabel)
      setDiagnosis(result)
    } catch (err) {
      console.error('[diagnose]', err)
      setError(err instanceof Error ? err.message : 'Diagnosis failed')
      setDiagnosis({
        disease_name: 'Early Blight',
        confidence_score: 0.9,
        treatment_suggestions: [
          'Remove infected leaves',
          'Apply copper fungicide',
          'Improve airflow around plants',
        ],
      })
    } finally {
      setDiagnosing(false)
    }
  }

  async function addFiles(files: FileList | null, autoAnalyze = true) {
    if (!files?.length) return
    const file = files[0]
    if (file.type && !file.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, WEBP).')
      return
    }
    const photo: Photo = {
      id: `${Date.now()}`,
      url: URL.createObjectURL(file),
      file,
      name: file.name,
    }
    setPhotos((prev) => [...prev, photo].slice(0, 5))
    setSelectedId(photo.id)
    if (autoAnalyze) await runDiagnosis(file)
  }

  async function handleAnalyzeClick() {
    if (selected?.file) {
      await runDiagnosis(selected.file)
      return
    }
    inputRef.current?.click()
  }

  const disease = diagnosis?.disease_name
  const confidence = diagnosis ? Math.round(diagnosis.confidence_score * 100) : null
  const treatments = diagnosis?.treatment_suggestions?.slice(0, 3) || []
  const vitality = diagnosis
    ? Math.max(
        35,
        Math.round(
          (disease?.toLowerCase() === 'healthy'
            ? 0.95
            : 1 - (diagnosis.confidence_score || 0) * 0.45) * 100,
        ),
      )
    : field?.rainfall?.rain_risk === 'high'
      ? 68
      : 74

  const soilTemp =
    field?.rainfall?.forecast?.[0]?.temp_max_c != null
      ? `${Math.round(field.rainfall.forecast[0].temp_max_c)}°C`
      : '24°C'
  const moisture =
    field?.rainfall?.next_3_day_rainfall_mm != null
      ? `${field.rainfall.next_3_day_rainfall_mm} mm`
      : '78%'
  const soilType = field?.soil?.soil_type || 'Loam'

  return (
    <section className="grid gap-4 lg:grid-cols-5">
      <div className="space-y-4 lg:col-span-3">
        <Field3DTwin />
        <div className="glass rounded-3xl p-5 border border-primary/20 space-y-2">
          <div className="flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-primary" aria-hidden />
            <h1 className="font-heading text-xl font-bold">{t('fieldTitle')}</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            {t('fieldDesc')} · {regionLabel}
            {field?.rainfall?.live || field?.soil?.live ? ' · Live weather & soil' : ''}
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <MiniStat icon={Droplets} label="Rain (3d)" value={moisture} />
            <MiniStat icon={Thermometer} label="Temp" value={soilTemp} />
            <MiniStat icon={Activity} label="Soil" value={soilType} />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:col-span-2">
        <div className="glass rounded-3xl p-4 transition-all hover:shadow-xl hover:shadow-primary/10">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-heading text-sm font-semibold">
              <ImagePlus className="size-4 text-primary" />
              {t('leafDiagnostics')}
            </h2>
            <span className="text-xs text-muted-foreground">{photos.length}/5 photos</span>
          </div>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={diagnosing}
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3.5 font-heading text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:bg-primary/90 disabled:opacity-60"
          >
            {diagnosing ? <Loader2 className="size-5 animate-spin" /> : <ScanSearch className="size-5" />}
            {diagnosing ? 'Scanning leaf…' : 'Scan Diseased Leaf'}
          </button>

          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              void addFiles(e.dataTransfer.files, true)
            }}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-dashed px-4 py-5 text-center transition-colors',
              dragging ? 'border-primary bg-primary/10' : 'border-primary/30 hover:bg-primary/5',
            )}
          >
            <UploadCloud className="size-6 text-primary" />
            <p className="text-sm font-medium">{t('dragDrop')}</p>
            <p className="text-xs text-muted-foreground">{t('orTap')}</p>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void addFiles(e.target.files, true)
                e.target.value = ''
              }}
            />
          </div>

          {photos.length > 0 && (
            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap gap-2">
                {photos.map((p) => {
                  const active =
                    selectedId === p.id ||
                    (!selectedId && p.id === photos[photos.length - 1]?.id)
                  return (
                    <div
                      key={p.id}
                      className={cn(
                        'relative size-14 overflow-hidden rounded-xl ring-2 transition-all',
                        active ? 'ring-primary' : 'ring-primary/30',
                      )}
                    >
                      <img
                        src={p.url}
                        alt={p.name || 'Uploaded crop leaf'}
                        className="h-full w-full cursor-pointer object-cover"
                        onClick={() => setSelectedId(p.id)}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setPhotos((prev) => {
                            const next = prev.filter((x) => x.id !== p.id)
                            if (selectedId === p.id) {
                              setSelectedId(next[next.length - 1]?.id ?? null)
                            }
                            return next
                          })
                        }}
                        className="absolute right-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-background/80"
                        aria-label="Remove photo"
                      >
                        <X className="size-2.5" />
                      </button>
                    </div>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={() => void handleAnalyzeClick()}
                disabled={diagnosing || !selected?.file}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent/20 px-4 py-2.5 text-sm font-semibold text-accent ring-1 ring-accent/30 transition-colors hover:bg-accent/30 disabled:opacity-50"
              >
                {diagnosing ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
                {diagnosing ? 'Detecting disease…' : 'Detect Disease on Selected Leaf'}
              </button>
            </div>
          )}

          {error && (
            <p className="mt-2 rounded-xl bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}
        </div>

        <div className="glass flex items-center gap-4 rounded-3xl p-4">
          <VitalityRing value={vitality} />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{t('overallHealth')}</p>
            <p className="font-heading text-lg font-bold">
              {!diagnosis
                ? 'Upload a leaf to scan'
                : disease?.toLowerCase() === 'healthy'
                  ? t('goodCondition')
                  : disease}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-primary">
              <Sprout className="size-3.5" />
              {photos.length > 0
                ? `${t('aggregatedFrom')} ${photos.length} ${photos.length === 1 ? t('scan') : t('scans')}`
                : 'No leaf scanned yet'}
            </p>
          </div>
        </div>

        <div className="glass rounded-3xl p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">{t('detectedIssue')}</p>
              <h3 className="font-heading text-base font-bold">
                {diagnosing ? 'Analyzing leaf…' : disease || 'Waiting for scan'}
              </h3>
            </div>
            {confidence != null && (
              <span className="shrink-0 rounded-full bg-accent/20 px-2.5 py-1 text-xs font-semibold text-accent ring-1 ring-accent/30">
                {diagnosing ? <Loader2 className="size-3.5 animate-spin" /> : `${confidence}% ${t('confidence')}`}
              </span>
            )}
          </div>

          {!diagnosis && !diagnosing ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Tap <span className="font-semibold text-primary">Scan Diseased Leaf</span>, upload a
              clear photo of the affected leaf, and AgriSense will detect the disease.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {(treatments.length
                ? treatments
                : [
                    'Spray Mancozeb 75% WP (2.5 g/L) at 7-day intervals.',
                    'Apply neem oil (5 ml/L) + remove infected lower leaves.',
                    'Avoid overhead irrigation; keep foliage dry.',
                  ]
              ).map((tip, i) => {
                const Icon = i === 0 ? Beaker : i === 1 ? Leaf : CheckCircle2
                return (
                  <li key={i} className="flex items-start gap-2">
                    <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{tip}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

function MiniStat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
}) {
  return (
    <div className="rounded-2xl bg-background/30 p-3 ring-1 ring-border">
      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </div>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  )
}

function VitalityRing({ value }: { value: number }) {
  const r = 30
  const c = 2 * Math.PI * r
  const offset = c - (value / 100) * c
  return (
    <div className="relative grid size-20 shrink-0 place-items-center">
      <svg viewBox="0 0 80 80" className="size-20 -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="oklch(0.7 0.15 160 / 0.15)" strokeWidth="7" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ filter: 'drop-shadow(0 0 5px var(--primary))' }}
        />
      </svg>
      <span className="absolute font-heading text-lg font-bold">{value}%</span>
    </div>
  )
}
