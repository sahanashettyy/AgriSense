'use client'

import Link from 'next/link'
import { ArrowRight, Globe, Leaf, Sparkles, LogIn, UserPlus } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { LOCALES } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { Landing3DScene } from '@/components/agrisense/landing-3d-scene'

export function WelcomeHero() {
  const { locale, setLocale, t } = useLanguage()

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background text-foreground selection:bg-primary/30">
      {/* Ambient background glow effects */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-32 top-1/4 size-96 rounded-full bg-primary/10 blur-[130px]" />
        <div className="absolute -right-24 top-1/3 size-80 rounded-full bg-accent/8 blur-[120px]" />
        <div className="absolute bottom-0 left-1/2 size-[650px] -translate-x-1/2 rounded-full bg-primary/8 blur-[150px]" />
      </div>

      {/* Top Header — Logo & Multi-Language Selector */}
      <header className="relative z-10 flex items-center justify-between px-6 py-6 sm:px-12">
        <div className="flex items-center gap-3">
          <div className="relative grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-primary/25 to-primary/10 ring-1 ring-primary/30 shadow-lg shadow-primary/5">
            <Leaf className="size-6 text-primary" />
          </div>
          <div className="leading-tight">
            <span className="font-heading text-xl font-bold tracking-tight text-foreground">AgriSense</span>
            <span className="ms-2 inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary ring-1 ring-primary/25">
              <Sparkles className="size-3" />
              {t('aiNative')}
            </span>
          </div>
        </div>

        {/* Multi-language Selector pills */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-card/60 p-1.5 ring-1 ring-border/50 backdrop-blur-md">
          <Globe className="ms-2 size-4 text-muted-foreground" />
          {LOCALES.map((loc) => (
            <button
              key={loc.id}
              type="button"
              onClick={() => setLocale(loc.id)}
              className={cn(
                'rounded-xl px-3 py-1.5 text-xs font-semibold transition-all',
                locale === loc.id
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground',
              )}
            >
              {loc.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Landing Hero Content */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-20 pt-4 text-center">
        {/* Title Tagline */}
        <div className="max-w-3xl space-y-3">
          <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.25em] text-primary ring-1 ring-primary/20 backdrop-blur-sm">
            <Sparkles className="size-3.5" />
            {t('welcomeTagline')}
          </p>
          <h1 className="font-heading text-4xl font-extrabold tracking-tight sm:text-6xl md:text-7xl">
            <span className="text-shimmer">AgriSense</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t('welcomeSubtitle')}
          </p>
        </div>

        {/* 3D Dynamic Interactive Graphics Canvas */}
        <Landing3DScene />

        {/* Login + Register Buttons */}
        <div className="mt-6 flex flex-col items-center gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
            <Link
              href="/login"
              className="group inline-flex items-center justify-center gap-2.5 rounded-2xl border border-border/60 bg-card/60 px-8 py-3.5 font-heading text-sm font-bold backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:bg-card focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <LogIn className="size-4.5 text-primary" />
              Log in
            </Link>
            <Link
              href="/register"
              className="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-primary px-9 py-3.5 font-heading text-sm font-bold text-primary-foreground shadow-2xl shadow-primary/25 transition-all hover:-translate-y-0.5 hover:shadow-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/60"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 opacity-0 transition-opacity group-hover:opacity-100" />
              <UserPlus className="relative size-4.5" />
              <span className="relative">Create account</span>
            </Link>
          </div>
          <p className="text-xs font-semibold text-muted-foreground/70">
            <Link href="/dashboard" className="text-primary hover:underline">
              Or continue as guest →
            </Link>
          </p>
        </div>
      </main>

      {/* Footer Accent Line */}
      <div className="relative z-10 mx-auto mb-6 h-px w-40 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
    </div>
  )
}
