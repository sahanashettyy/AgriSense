'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Cloud,
  Droplets,
  Leaf,
  Sparkles,
  ChevronDown,
  Globe,
  LogOut,
} from 'lucide-react'
import { REGIONS } from '@/lib/agrisense-data'
import { getFieldContext } from '@/lib/api'
import { useFarm } from '@/lib/farm-context'
import { useAuth } from '@/lib/auth-context'
import { LOCALES } from '@/lib/i18n'
import { useLanguage } from '@/lib/language-context'
import { cn } from '@/lib/utils'

export function SiteHeader() {
  const { locale, setLocale, t } = useLanguage()
  const { regionId, setRegionId, regionLabel } = useFarm()
  const { user, isAuthenticated, logout, homePath } = useAuth()
  const [regionOpen, setRegionOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [weather, setWeather] = useState<{ temp: string; rain: string; summary: string }>({
    temp: '—',
    rain: '—',
    summary: 'Loading…',
  })

  const activeRegion = REGIONS.find((r) => r.id === regionId) ?? REGIONS[0]
  const activeLocale = LOCALES.find((l) => l.id === locale) ?? LOCALES[0]

  useEffect(() => {
    let cancelled = false
    getFieldContext(regionLabel)
      .then((data) => {
        if (cancelled) return
        const day = data.rainfall?.forecast?.[0]
        const temp =
          day?.temp_max_c != null ? `${Math.round(day.temp_max_c)}°C` : '—'
        const rain =
          data.rainfall?.next_3_day_rainfall_mm != null
            ? `${data.rainfall.next_3_day_rainfall_mm} mm`
            : '—'
        const summary =
          data.rainfall?.rain_risk === 'high'
            ? 'Heavy rain risk'
            : data.rainfall?.rain_risk === 'low'
              ? 'Mostly dry'
              : 'Mixed weather'
        setWeather({ temp, rain, summary })
      })
      .catch(() => {
        if (!cancelled) setWeather({ temp: '28°C', rain: '—', summary: 'Offline' })
      })
    return () => {
      cancelled = true
    }
  }, [regionLabel])

  return (
    <header className="glass sticky top-0 z-40 rounded-none border-x-0 border-t-0 px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3">
        <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-90">
          <div className="relative grid size-11 place-items-center rounded-2xl bg-primary/15 ring-1 ring-primary/25">
            <Leaf className="relative size-6 text-primary" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="font-heading text-lg font-bold tracking-tight">AgriSense</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary ring-1 ring-primary/25">
                <Sparkles className="size-3" />
                {t('aiNative')}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{t('headerTagline')}</p>
          </div>
        </Link>

        <div className="ms-auto flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setRegionOpen((v) => !v)}
              onBlur={() => setTimeout(() => setRegionOpen(false), 120)}
              className="glass flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors hover:bg-primary/10"
              aria-haspopup="listbox"
              aria-expanded={regionOpen}
            >
              <span className="size-2 rounded-full bg-primary shadow-[0_0_6px] shadow-primary/50" aria-hidden />
              {activeRegion.label}
              <ChevronDown className={cn('size-4 text-muted-foreground transition-transform', regionOpen && 'rotate-180')} />
            </button>
            {regionOpen && (
              <ul role="listbox" className="glass-strong absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-xl p-1">
                {REGIONS.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setRegionId(r.id)
                        setRegionOpen(false)
                      }}
                      className={cn(
                        'flex w-full items-center rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-primary/15',
                        r.id === regionId && 'bg-primary/15 text-primary',
                      )}
                    >
                      {r.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="glass hidden h-11 items-center gap-3 rounded-xl px-3 text-sm sm:flex">
            <span className="flex items-center gap-1.5 font-semibold">
              <Cloud className="size-4 text-primary" />
              {weather.temp}
            </span>
            <span className="hidden text-muted-foreground md:inline">{weather.summary}</span>
            <span className="flex items-center gap-1 text-muted-foreground">
              <Droplets className="size-3.5 text-chart-3" />
              {weather.rain}
            </span>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              onBlur={() => setTimeout(() => setLangOpen(false), 120)}
              className="glass flex h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition-colors hover:bg-primary/10"
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              aria-label="Select language"
            >
              <Globe className="size-4 text-primary" />
              <span>{activeLocale.label}</span>
              <ChevronDown className={cn('size-4 text-muted-foreground transition-transform', langOpen && 'rotate-180')} />
            </button>
            {langOpen && (
              <ul role="listbox" className="glass-strong absolute right-0 z-50 mt-2 w-36 overflow-hidden rounded-xl p-1">
                {LOCALES.map((loc) => (
                  <li key={loc.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setLocale(loc.id)
                        setLangOpen(false)
                      }}
                      className={cn(
                        'flex w-full items-center rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-primary/15',
                        loc.id === locale && 'bg-primary/15 text-primary font-semibold',
                      )}
                    >
                      {loc.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <Link
                href={homePath}
                className="glass hidden h-11 items-center rounded-xl px-3 text-xs font-semibold sm:flex"
              >
                {user.name.split(' ')[0]} · {user.role}
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout()
                  window.location.href = '/login'
                }}
                className="glass flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition-colors hover:bg-destructive/10"
                aria-label="Log out"
              >
                <LogOut className="size-4" />
                <span className="hidden sm:inline">Log out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="glass flex h-11 items-center rounded-xl px-3.5 text-sm font-semibold transition-colors hover:bg-primary/10"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="flex h-11 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/30"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
