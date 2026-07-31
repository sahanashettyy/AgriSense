'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Building2,
  CheckCircle2,
  IndianRupee,
  Loader2,
  MapPin,
  Phone,
  Star,
  Store,
  Users,
  X,
} from 'lucide-react'
import { getBuyersForCrop, type Buyer, type BuyerType } from '@/lib/buyer-marketplace'
import { cn } from '@/lib/utils'

type Props = {
  open: boolean
  onClose: () => void
  cropId: string
  cropLabel: string
  regionLabel: string
  mandiPrice: number
}

type Step = 'list' | 'contact' | 'success'

type SaleReceipt = {
  buyer: Buyer
  qty: number
  total: number
  orderId: string
}

export function SellBuyersModal({
  open,
  onClose,
  cropId,
  cropLabel,
  regionLabel,
  mandiPrice,
}: Props) {
  const [filter, setFilter] = useState<'all' | BuyerType>('all')
  const [selected, setSelected] = useState<string | null>(null)
  const [step, setStep] = useState<Step>('list')
  const [qty, setQty] = useState(10)
  const [selling, setSelling] = useState(false)
  const [receipt, setReceipt] = useState<SaleReceipt | null>(null)

  const buyers = useMemo(
    () => getBuyersForCrop(cropId, regionLabel, mandiPrice),
    [cropId, regionLabel, mandiPrice],
  )

  const filtered = useMemo(() => {
    if (filter === 'all') return buyers
    return buyers.filter((b) => b.type === filter)
  }, [buyers, filter])

  const activeBuyer = buyers.find((b) => b.id === selected) || null

  function resetAndClose() {
    setFilter('all')
    setSelected(null)
    setStep('list')
    setQty(10)
    setSelling(false)
    setReceipt(null)
    onClose()
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') resetAndClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (!open) {
      setFilter('all')
      setSelected(null)
      setStep('list')
      setQty(10)
      setSelling(false)
      setReceipt(null)
    }
  }, [open])

  if (!open) return null

  const customers = buyers.filter((b) => b.type === 'customer').length
  const businesses = buyers.filter((b) => b.type === 'business').length

  async function confirmSale() {
    if (!activeBuyer) return
    setSelling(true)
    await new Promise((r) => setTimeout(r, 700))
    const safeQty = Math.max(1, Math.min(activeBuyer.demandQty, qty))
    setReceipt({
      buyer: activeBuyer,
      qty: safeQty,
      total: safeQty * activeBuyer.offerPrice,
      orderId: `AS-${Date.now().toString().slice(-8)}`,
    })
    setSelling(false)
    setStep('success')
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close buyers list"
        className="absolute inset-0 bg-background/70 backdrop-blur-sm"
        onClick={resetAndClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="buyers-title"
        className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-border/60 bg-card shadow-2xl sm:rounded-3xl"
      >
        {step === 'success' && receipt ? (
          <SuccessView
            receipt={receipt}
            cropLabel={cropLabel}
            onDone={resetAndClose}
            onSellMore={() => {
              setReceipt(null)
              setSelected(null)
              setStep('list')
              setQty(10)
            }}
          />
        ) : step === 'contact' && activeBuyer ? (
          <ContactView
            buyer={activeBuyer}
            cropLabel={cropLabel}
            qty={qty}
            setQty={setQty}
            selling={selling}
            onBack={() => setStep('list')}
            onConfirm={confirmSale}
            onClose={resetAndClose}
          />
        ) : (
          <>
            <div className="flex items-start justify-between gap-3 border-b border-border/50 px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Sell Now · Buyer marketplace
                </p>
                <h2 id="buyers-title" className="mt-1 font-heading text-xl font-bold">
                  Customers & corporations for {cropLabel}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {customers} customers · {businesses} businesses near {regionLabel} · Mandi ₹
                  {mandiPrice.toLocaleString('en-IN')}/qtl
                </p>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                aria-label="Close"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="flex gap-1 border-b border-border/40 px-5 py-2">
              {(
                [
                  { id: 'all' as const, label: 'All', icon: Store },
                  { id: 'customer' as const, label: 'Customers', icon: Users },
                  { id: 'business' as const, label: 'Corporations', icon: Building2 },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilter(id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                    filter === id
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )}
                >
                  <Icon className="size-3.5" />
                  {label}
                </button>
              ))}
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {filtered.map((buyer) => (
                <BuyerCard
                  key={buyer.id}
                  buyer={buyer}
                  mandiPrice={mandiPrice}
                  selected={selected === buyer.id}
                  onSelect={() => setSelected(buyer.id)}
                  onContact={() => {
                    setSelected(buyer.id)
                    setQty(Math.min(10, buyer.demandQty))
                    setStep('contact')
                  }}
                />
              ))}
            </div>

            <div className="border-t border-border/50 bg-secondary/30 px-5 py-3 text-xs text-muted-foreground">
              Select a buyer, then Contact buyer to complete the sale.
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function BuyerCard({
  buyer,
  mandiPrice,
  selected,
  onSelect,
  onContact,
}: {
  buyer: Buyer
  mandiPrice: number
  selected: boolean
  onSelect: () => void
  onContact: () => void
}) {
  const delta = buyer.offerPrice - mandiPrice
  const better = delta >= 0

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
      className={cn(
        'w-full cursor-pointer rounded-2xl border p-4 text-left transition-all',
        selected
          ? 'border-primary bg-primary/10 ring-1 ring-primary/30'
          : 'border-border/50 bg-background/40 hover:border-primary/40',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                buyer.type === 'business'
                  ? 'bg-accent/15 text-accent'
                  : 'bg-primary/15 text-primary',
              )}
            >
              {buyer.type === 'business' ? 'Corporation' : 'Customer'}
            </span>
            <span className="text-[11px] text-muted-foreground">{buyer.category}</span>
            {buyer.verified && (
              <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary">
                <CheckCircle2 className="size-3" />
                Verified
              </span>
            )}
          </div>
          <h3 className="mt-1.5 font-heading text-base font-bold">{buyer.name}</h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3 shrink-0" />
            {buyer.location} · {buyer.distanceKm} km
          </p>
        </div>

        <div className="text-right">
          <p className="flex items-center justify-end font-heading text-lg font-bold">
            <IndianRupee className="size-4" />
            {buyer.offerPrice.toLocaleString('en-IN')}
            <span className="ml-0.5 text-xs font-normal text-muted-foreground">/qtl</span>
          </p>
          <p
            className={cn(
              'text-[11px] font-semibold',
              better ? 'text-primary' : 'text-destructive',
            )}
          >
            {better ? '+' : ''}
            {delta.toLocaleString('en-IN')} vs mandi
          </p>
        </div>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{buyer.note}</p>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
        <span className="inline-flex items-center gap-1 font-medium">
          <Star className="size-3.5 fill-accent text-accent" />
          {buyer.rating.toFixed(1)}
        </span>
        <span>Demand: {buyer.demandQty} qtl</span>
        <span>Pay: {buyer.payment}</span>
        <span className="inline-flex items-center gap-1">
          <Phone className="size-3" />
          {buyer.phone}
        </span>
      </div>

      {selected && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onContact()
            }}
            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Contact buyer
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onContact()
            }}
            className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground"
          >
            Share lot details
          </button>
        </div>
      )}
    </div>
  )
}

function ContactView({
  buyer,
  cropLabel,
  qty,
  setQty,
  selling,
  onBack,
  onConfirm,
  onClose,
}: {
  buyer: Buyer
  cropLabel: string
  qty: number
  setQty: (n: number) => void
  selling: boolean
  onBack: () => void
  onConfirm: () => void
  onClose: () => void
}) {
  const total = Math.max(1, qty) * buyer.offerPrice

  return (
    <div className="flex flex-col">
      <div className="flex items-start justify-between gap-3 border-b border-border/50 px-5 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Contact buyer</p>
          <h2 id="buyers-title" className="mt-1 font-heading text-xl font-bold">
            {buyer.name}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {buyer.phone} · {buyer.payment}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl p-2 text-muted-foreground hover:bg-secondary"
          aria-label="Close"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="space-y-4 px-5 py-5">
        <div className="rounded-2xl border border-border/50 bg-secondary/30 p-4 text-sm">
          <p className="font-medium">{cropLabel} deal</p>
          <p className="mt-1 text-muted-foreground">
            Offer ₹{buyer.offerPrice.toLocaleString('en-IN')}/qtl · Max demand {buyer.demandQty} qtl
          </p>
          <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3" />
            {buyer.location} · {buyer.distanceKm} km
          </p>
        </div>

        <label className="block text-sm font-medium">
          Quantity to sell (quintals)
          <input
            type="number"
            min={1}
            max={buyer.demandQty}
            value={qty}
            onChange={(e) => setQty(Number(e.target.value) || 1)}
            className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-base outline-none ring-primary focus:ring-2"
          />
        </label>

        <div className="flex items-center justify-between rounded-2xl bg-primary/10 px-4 py-3">
          <span className="text-sm text-muted-foreground">Estimated payout</span>
          <span className="flex items-center font-heading text-xl font-bold">
            <IndianRupee className="size-5" />
            {total.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border/50 px-5 py-4">
        <button
          type="button"
          onClick={onBack}
          disabled={selling}
          className="rounded-xl bg-secondary px-4 py-2.5 text-sm font-semibold"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={selling || qty < 1}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
        >
          {selling ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Confirming sale…
            </>
          ) : (
            'Confirm & sell'
          )}
        </button>
      </div>
    </div>
  )
}

function SuccessView({
  receipt,
  cropLabel,
  onDone,
  onSellMore,
}: {
  receipt: SaleReceipt
  cropLabel: string
  onDone: () => void
  onSellMore: () => void
}) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <div className="grid size-16 place-items-center rounded-full bg-primary/15 text-primary ring-1 ring-primary/30">
        <CheckCircle2 className="size-9" />
      </div>
      <h2 id="buyers-title" className="mt-4 font-heading text-2xl font-bold text-primary">
        Sold successfully
      </h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Your {cropLabel.toLowerCase()} lot was sold to {receipt.buyer.name}. Payment via{' '}
        {receipt.buyer.payment}.
      </p>

      <div className="mt-6 w-full max-w-sm space-y-2 rounded-2xl border border-border/50 bg-secondary/30 p-4 text-left text-sm">
        <Row label="Order ID" value={receipt.orderId} />
        <Row label="Buyer" value={receipt.buyer.name} />
        <Row label="Quantity" value={`${receipt.qty} qtl`} />
        <Row
          label="Rate"
          value={`₹${receipt.buyer.offerPrice.toLocaleString('en-IN')}/qtl`}
        />
        <Row
          label="Total"
          value={`₹${receipt.total.toLocaleString('en-IN')}`}
          strong
        />
      </div>

      <div className="mt-6 flex w-full max-w-sm flex-wrap gap-2">
        <button
          type="button"
          onClick={onSellMore}
          className="flex-1 rounded-xl bg-secondary px-4 py-2.5 text-sm font-semibold"
        >
          Sell more
        </button>
        <button
          type="button"
          onClick={onDone}
          className="flex-1 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground"
        >
          Done
        </button>
      </div>
    </div>
  )
}

function Row({
  label,
  value,
  strong,
}: {
  label: string
  value: string
  strong?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn(strong && 'font-heading text-base font-bold')}>{value}</span>
    </div>
  )
}
