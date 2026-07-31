'use client'

import Link from 'next/link'
import {
  Building2,
  IndianRupee,
  LogOut,
  MapPin,
  Phone,
  ShoppingBag,
  Star,
  Users,
} from 'lucide-react'
import { SiteHeader } from '@/components/agrisense/site-header'
import { AuthGate } from '@/components/agrisense/auth-gate'
import { getBuyersForCrop } from '@/lib/buyer-marketplace'
import { useAuth } from '@/lib/auth-context'
import { useFarm } from '@/lib/farm-context'
import { CROPS } from '@/lib/agrisense-data'
import { cn } from '@/lib/utils'

export default function BuyerHomePage() {
  return (
    <AuthGate allowRoles={['buyer']}>
      <BuyerHomeInner />
    </AuthGate>
  )
}

function BuyerHomeInner() {
  const { user, logout } = useAuth()
  const { cropId, regionLabel } = useFarm()
  const crop = CROPS.find((c) => c.id === cropId) || CROPS[0]
  const listings = getBuyersForCrop(cropId, regionLabel, crop.current).slice(0, 6)

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
        <div className="glass flex flex-wrap items-start justify-between gap-4 rounded-3xl p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Buyer portal</p>
            <h1 className="mt-1 font-heading text-2xl font-bold sm:text-3xl">
              Hello, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse nearby sellers & corporations dealing in {crop.label.toLowerCase()} around{' '}
              {regionLabel}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              logout()
              window.location.href = '/login'
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-secondary px-3 py-2 text-sm font-semibold"
          >
            <LogOut className="size-4" />
            Log out
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Stat icon={ShoppingBag} label="Active offers" value={String(listings.length)} />
          <Stat icon={Users} label="Your role" value="Buyer" />
          <Stat icon={Phone} label="Verified phone" value={`+91 ${user?.phone}`} />
        </div>

        <section className="space-y-3">
          <h2 className="font-heading text-lg font-bold">Marketplace matches</h2>
          {listings.map((b) => (
            <div
              key={b.id}
              className="glass flex flex-wrap items-start justify-between gap-3 rounded-2xl p-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      'rounded-md px-2 py-0.5 text-[10px] font-bold uppercase',
                      b.type === 'business' ? 'bg-accent/15 text-accent' : 'bg-primary/15 text-primary',
                    )}
                  >
                    {b.type === 'business' ? 'Corporation' : 'Customer peer'}
                  </span>
                  <span className="text-xs text-muted-foreground">{b.category}</span>
                </div>
                <h3 className="mt-1 font-heading font-bold">{b.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="size-3" />
                  {b.location} · {b.distanceKm} km
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{b.note}</p>
              </div>
              <div className="text-right">
                <p className="flex items-center justify-end font-heading text-lg font-bold">
                  <IndianRupee className="size-4" />
                  {b.offerPrice.toLocaleString('en-IN')}
                  <span className="ml-1 text-xs font-normal text-muted-foreground">/qtl</span>
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs">
                  <Star className="size-3 fill-accent text-accent" />
                  {b.rating}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{b.payment}</p>
              </div>
            </div>
          ))}
        </section>

        <p className="text-center text-xs text-muted-foreground">
          Sellers use the farm dashboard to list & sell.{' '}
          <Link href="/dashboard/market" className="text-primary hover:underline">
            Preview market hub
          </Link>
        </p>
      </main>
    </div>
  )
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Building2
  label: string
  value: string
}) {
  return (
    <div className="glass rounded-2xl p-4">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <Icon className="size-3.5 text-primary" />
        {label}
      </p>
      <p className="mt-2 font-heading text-lg font-bold">{value}</p>
    </div>
  )
}
