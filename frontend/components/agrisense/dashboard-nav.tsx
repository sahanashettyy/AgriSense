'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Scan,
  Sprout,
  LineChart,
  MessageCircle,
  ChevronLeft,
} from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/dashboard', icon: LayoutDashboard, labelKey: 'navOverview' as const, exact: true },
  { href: '/dashboard/field', icon: Scan, labelKey: 'navField' as const },
  { href: '/dashboard/crop-recommendation', icon: Sprout, labelKey: 'navCrop' as const },
  { href: '/dashboard/market', icon: LineChart, labelKey: 'navMarket' as const },
  { href: '/dashboard/companion', icon: MessageCircle, labelKey: 'navCompanion' as const },
]

export function DashboardNav() {
  const pathname = usePathname()
  const { t } = useLanguage()

  return (
    <nav className="glass flex flex-col gap-1 rounded-2xl p-2 lg:sticky lg:top-24">
      <Link
        href="/"
        className="mb-2 flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground"
      >
        <ChevronLeft className="size-3.5" />
        Home
      </Link>

      {NAV_ITEMS.map(({ href, icon: Icon, labelKey, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
              active
                ? 'bg-primary/15 text-primary ring-1 ring-primary/25'
                : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground',
            )}
          >
            <Icon className={cn('size-4 shrink-0', active && 'text-primary')} />
            {t(labelKey)}
          </Link>
        )
      })}
    </nav>
  )
}
