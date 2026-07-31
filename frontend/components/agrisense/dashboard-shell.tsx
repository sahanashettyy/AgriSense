'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SiteHeader } from '@/components/agrisense/site-header'
import { DashboardNav } from '@/components/agrisense/dashboard-nav'
import { CompanionChat } from '@/components/agrisense/companion-chat'
import { useLanguage } from '@/lib/language-context'
import { cn } from '@/lib/utils'

const MOBILE_ITEMS = [
  { href: '/dashboard', labelKey: 'navOverview' as const, exact: true },
  { href: '/dashboard/field', labelKey: 'navField' as const },
  { href: '/dashboard/crop-recommendation', labelKey: 'navCrop' as const },
  { href: '/dashboard/market', labelKey: 'navMarket' as const },
  { href: '/dashboard/companion', labelKey: 'navCompanion' as const },
]

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { t } = useLanguage()
  const isCompanionPage = pathname === '/dashboard/companion'

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <div className="border-b border-border px-4 py-2 lg:hidden">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {MOBILE_ITEMS.map(({ href, labelKey, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                  active
                    ? 'bg-primary/15 text-primary ring-1 ring-primary/25'
                    : 'bg-secondary/50 text-muted-foreground',
                )}
              >
                {t(labelKey)}
              </Link>
            )
          })}
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <DashboardNav />
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      {!isCompanionPage && <CompanionChat />}
    </div>
  )
}
