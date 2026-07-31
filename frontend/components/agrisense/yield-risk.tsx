'use client'

import { AlertTriangle, ShieldCheck, TrendingDown, IndianRupee } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'

import { Yield3DRisk } from '@/components/agrisense/yield-3d-risk'

export function YieldRisk() {
  const { t } = useLanguage()
  const impact = 18
  const lostRevenue = 6480
  const protectedRevenue = 29520

  return (
    <div className="space-y-5">
      <Yield3DRisk />
      <div>
        <h1 className="font-heading text-xl font-bold sm:text-2xl">{t('yieldTitle')}</h1>
      </div>

      <div className="glass rounded-3xl p-5 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-accent/10">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-heading text-base font-bold">
            <TrendingDown className="size-5 text-accent" />
            {t('yieldTitle')}
          </h2>
          <span className="flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-semibold text-accent ring-1 ring-accent/25">
            <AlertTriangle className="size-3.5" />
            {t('actionNeeded')}
          </span>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-end justify-between">
            <p className="text-sm text-muted-foreground">{t('yieldImpact')}</p>
            <span className="font-heading text-2xl font-bold text-accent">{impact}%</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-secondary/60">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary via-accent to-destructive"
              style={{ width: `${impact * 3}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
            <span>{t('low')}</span>
            <span>{t('moderate')}</span>
            <span>{t('severe')}</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-destructive/10 p-3 ring-1 ring-destructive/20">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <TrendingDown className="size-3.5 text-destructive" />
              {t('atRisk')}
            </p>
            <p className="mt-1 flex items-center font-heading text-xl font-bold text-destructive">
              <IndianRupee className="size-4" />
              {lostRevenue.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-muted-foreground">{t('ifNoTreatment')}</p>
          </div>
          <div className="rounded-2xl bg-primary/10 p-3 ring-1 ring-primary/20">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5 text-primary" />
              {t('protected')}
            </p>
            <p className="mt-1 flex items-center font-heading text-xl font-bold text-primary">
              <IndianRupee className="size-4" />
              {protectedRevenue.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-muted-foreground">{t('afterAction')}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
