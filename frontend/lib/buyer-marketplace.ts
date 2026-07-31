export type BuyerType = 'customer' | 'business'

export type Buyer = {
  id: string
  name: string
  type: BuyerType
  category: string
  location: string
  distanceKm: number
  offerPrice: number
  demandQty: number
  payment: string
  rating: number
  phone: string
  note: string
  verified: boolean
}

/** Deterministic offer offset from a seed so SSR/client stay stable */
function offset(seed: number, spread: number) {
  return ((seed * 37) % (spread * 2 + 1)) - spread
}

export function getBuyersForCrop(cropId: string, regionLabel: string, mandiPrice: number): Buyer[] {
  const base = Math.max(800, Math.round(mandiPrice || 2000))
  const region = regionLabel.replace(', IN', '') || 'Your region'
  const cropLabel =
    cropId === 'wheat' ? 'wheat' : cropId === 'onion' ? 'onion' : 'tomato'

  const rows: Omit<Buyer, 'offerPrice'>[] = [
    {
      id: 'c1',
      name: 'Ananya Fresh Mart',
      type: 'customer',
      category: 'Retail grocery',
      location: `${region} city market`,
      distanceKm: 4.2,
      demandQty: 8,
      payment: 'Cash on delivery',
      rating: 4.6,
      phone: '+91 98220 11452',
      note: `Weekly ${cropLabel} for retail shelves. Prefers graded produce.`,
      verified: true,
    },
    {
      id: 'c2',
      name: 'Hotel Green Valley',
      type: 'customer',
      category: 'Hospitality',
      location: `${region} highway belt`,
      distanceKm: 11.5,
      demandQty: 15,
      payment: 'UPI / weekly invoice',
      rating: 4.4,
      phone: '+91 97654 22108',
      note: 'Kitchen purchase for 3 restaurants. Needs consistent supply.',
      verified: true,
    },
    {
      id: 'c3',
      name: 'Shriram Kirana & Vegetables',
      type: 'customer',
      category: 'Local trader',
      location: `Near APMC, ${region}`,
      distanceKm: 2.8,
      demandQty: 20,
      payment: 'Same-day cash',
      rating: 4.2,
      phone: '+91 90112 77834',
      note: 'Buys directly from farms before mandi opens.',
      verified: false,
    },
    {
      id: 'c4',
      name: 'Sunrise Caterers Pvt Lot',
      type: 'customer',
      category: 'Bulk catering',
      location: `${region} industrial area`,
      distanceKm: 18,
      demandQty: 35,
      payment: 'Net-7 bank transfer',
      rating: 4.1,
      phone: '+91 88990 44521',
      note: 'Event & canteen contracts this month — high volume.',
      verified: true,
    },
    {
      id: 'b1',
      name: 'AgroLink Foods Ltd',
      type: 'business',
      category: 'Food processing',
      location: `${region} SEZ`,
      distanceKm: 32,
      demandQty: 120,
      payment: 'Net-15 corporate',
      rating: 4.8,
      phone: '+91 22 4088 1200',
      note: `Contract buy for ${cropLabel} pulp / packing line. Quality check on arrival.`,
      verified: true,
    },
    {
      id: 'b2',
      name: 'Bharat Fresh Retail Corp',
      type: 'business',
      category: 'Supermarket chain',
      location: `Regional DC, ${region}`,
      distanceKm: 24,
      demandQty: 90,
      payment: 'Net-10 + GST invoice',
      rating: 4.7,
      phone: '+91 80 4660 3300',
      note: 'Procurement desk open today. Prefers FSSAI-compliant lots.',
      verified: true,
    },
    {
      id: 'b3',
      name: `${region} Farmer Producer Org (FPO)`,
      type: 'business',
      category: 'FPO / cooperative',
      location: `Taluka HQ, ${region}`,
      distanceKm: 9.5,
      demandQty: 60,
      payment: 'Escrow via FPO',
      rating: 4.5,
      phone: '+91 98765 33011',
      note: 'Aggregates village produce and sells to institutional buyers.',
      verified: true,
    },
    {
      id: 'b4',
      name: 'ExportVista Agri Corp',
      type: 'business',
      category: 'Exporter',
      location: 'JNPT / regional port desk',
      distanceKm: 85,
      demandQty: 200,
      payment: 'LC / advance 30%',
      rating: 4.3,
      phone: '+91 22 6712 9088',
      note: `Export-grade ${cropLabel}. Needs residue certificate & size sorting.`,
      verified: true,
    },
    {
      id: 'b5',
      name: 'Mandi Commission House — Patel & Co',
      type: 'business',
      category: 'APMC broker',
      location: `Main APMC, ${region}`,
      distanceKm: 6.1,
      demandQty: 50,
      payment: 'Mandi settlement T+1',
      rating: 4.0,
      phone: '+91 94220 55678',
      note: 'Can auction your lot this evening if truck arrives by 4 PM.',
      verified: true,
    },
  ]

  return rows.map((row, i) => ({
    ...row,
    offerPrice: Math.max(500, base + offset(i + cropId.length, row.type === 'business' ? 180 : 120)),
  }))
}
