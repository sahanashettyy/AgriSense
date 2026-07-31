'use client'

import Link from 'next/link'
import {
  Scan,
  Sprout,
  LineChart,
  MessageCircle,
  ArrowRight,
  Brain,
} from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { cn } from '@/lib/utils'

const MODULES = [
  { href: '/dashboard/crop-recommendation', icon: Sprout, titleKey: 'moduleCrop' as const, descKey: 'moduleCropDesc' as const, featured: true },
  { href: '/dashboard/field', icon: Scan, titleKey: 'moduleField' as const, descKey: 'moduleFieldDesc' as const },
  { href: '/dashboard/market', icon: LineChart, titleKey: 'moduleMarket' as const, descKey: 'moduleMarketDesc' as const },
  { href: '/dashboard/companion', icon: MessageCircle, titleKey: 'moduleCompanion' as const, descKey: 'moduleCompanionDesc' as const },
]

export function DashboardOverview() {
  const { t } = useLanguage()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass rounded-3xl p-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary ring-1 ring-primary/25">
            <Brain className="size-3.5" />
            Command Hub
          </span>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl mt-2">{t('dashboardTitle')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('dashboardSubtitle')}</p>
        </div>
        <Link
          href="/dashboard/field"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 font-heading text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:bg-primary/90"
        >
          <Scan className="size-4" />
          Scan Diseased Leaf
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {MODULES.map(({ href, icon: Icon, titleKey, descKey, featured }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'glass group rounded-3xl p-6 transition-all hover:-translate-y-1.5 hover:shadow-2xl flex flex-col justify-between relative overflow-hidden',
              featured && 'ring-2 ring-primary/40 bg-gradient-to-br from-primary/10 via-card to-card',
            )}
          >
            {featured && (
              <span className="absolute top-0 right-0 rounded-bl-2xl bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                Featured Engine
              </span>
            )}
            <div>
              <div className="flex items-start justify-between">
                <span className={cn(
                  'grid size-13 place-items-center rounded-2xl ring-1 transition-colors',
                  featured
                    ? 'bg-primary text-primary-foreground ring-primary'
                    : 'bg-primary/10 text-primary ring-primary/25 group-hover:bg-primary/20'
                )}>
                  <Icon className="size-6" />
                </span>
                <ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
              </div>
              <h2 className="mt-5 font-heading text-lg font-bold">{t(titleKey)}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(descKey)}</p>
            </div>
            <div className="mt-6 pt-3 border-t border-border/40 flex items-center justify-between">
              <span className="text-xs font-semibold text-primary group-hover:underline">
                {t('openModule')}
              </span>
              <span className="text-[11px] text-muted-foreground font-medium">Interactive Section</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
