export type Region = {
  id: string
  label: string
}

export const REGIONS: Region[] = [
  { id: 'punjab', label: 'Punjab, IN' },
  { id: 'maharashtra', label: 'Maharashtra, IN' },
  { id: 'up', label: 'Uttar Pradesh, IN' },
  { id: 'karnataka', label: 'Karnataka, IN' },
  { id: 'tn', label: 'Tamil Nadu, IN' },
  { id: 'wb', label: 'West Bengal, IN' },
  { id: 'gujarat', label: 'Gujarat, IN' },
]

export type Crop = {
  id: string
  label: string
  unit: string
  current: number
  trendPct: number
}

export const CROPS: Crop[] = [
  { id: 'tomato', label: 'Tomatoes', unit: '₹/quintal', current: 2400, trendPct: 12 },
  { id: 'wheat', label: 'Wheat', unit: '₹/quintal', current: 2210, trendPct: -3 },
  { id: 'onion', label: 'Onions', unit: '₹/quintal', current: 1850, trendPct: 6 },
]

export type PricePoint = {
  day: number
  label: string
  price: number
  predicted: boolean
}

function buildSeries(base: number, volatility: number, drift: number): PricePoint[] {
  const points: PricePoint[] = []
  let value = base
  for (let i = -29; i <= 7; i++) {
    const wave = Math.sin(i / 4) * volatility
    const noise = ((i * 928371) % 7) - 3
    value = base + wave + noise * (volatility / 6) + drift * i
    points.push({
      day: i,
      label: i <= 0 ? `D${i === 0 ? '0' : i}` : `+${i}d`,
      price: Math.round(value),
      predicted: i > 0,
    })
  }
  return points
}

export const PRICE_SERIES: Record<string, PricePoint[]> = {
  tomato: buildSeries(2200, 180, 9),
  wheat: buildSeries(2260, 90, -3),
  onion: buildSeries(1780, 140, 6),
}

export type FieldNode = {
  id: string
  label: string
  value: string
  x: number
  y: number
  tone: 'mint' | 'amber' | 'sky'
}

export const FIELD_NODES: FieldNode[] = [
  { id: 'moisture', label: 'Moisture', value: '78%', x: 26, y: 40, tone: 'sky' },
  { id: 'soil-temp', label: 'Soil Temp', value: '24°C', x: 64, y: 30, tone: 'amber' },
  { id: 'health', label: 'Health Index', value: 'Good', x: 48, y: 66, tone: 'mint' },
]

export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  text: string
}

export function botReply(prompt: string): string {
  const p = prompt.toLowerCase()
  if (p.includes('neem') || p.includes('नीम')) {
    return 'Neem pesticide: Soak 5 kg crushed neem leaves in 10 L water overnight. Strain, add 20 g soap as a sticker, dilute to 50 L and spray in early evening. Repeat every 7 days.'
  }
  if (p.includes('mandi') || p.includes('best') || p.includes('मंडी')) {
    return 'Ludhiana Mandi is currently paying ₹2,480/quintal for tomatoes — about ₹80 above your local rate. Transport is viable if your load exceeds 6 quintals.'
  }
  if (p.includes('harvest') || p.includes('today') || p.includes('कटाई')) {
    return 'Yes — harvest within 48 hours. Heavy rainfall is forecast and your tomatoes have a 4-day shelf life. Selling now protects roughly ₹6,400 of revenue.'
  }
  return 'Based on your field data, keep soil moisture near 75% and re-check leaf photos in 3 days. I can also alert you when regional mandi prices peak.'
}

// ─── Regional AI Crop Recommendation Engine Data & Models ───

export type SoilType = 'loamy' | 'clay' | 'sandy' | 'black' | 'red'
export type Season = 'kharif' | 'rabi' | 'zaid'
export type MoistureLevel = 'low' | 'moderate' | 'high'

export type CropRecommendation = {
  id: string
  name: string
  nameHi: string
  suitability: number
  yieldRange: string
  reason: string
  reasonHi: string
  waterReq: string
  profitIndex: string
  icon: string
}

type RecInput = {
  regionId: string
  soil: SoilType
  season: Season
  moisture: MoistureLevel
}

const CROP_DB: Record<string, CropRecommendation[]> = {
  punjab: [
    { id: 'wheat', name: 'Wheat (HD-3086)', nameHi: 'गेहूँ (HD-3086)', suitability: 95, yieldRange: '48–54 q/acre', waterReq: 'Medium', profitIndex: 'High (₹45k/acre)', reason: 'Alluvial loamy soil combined with cool Rabi temperatures maximizes tiller density.', reasonHi: 'Rabi तापमान के साथ जलोढ़ दोमट मिट्टी कल्ले के घनत्व को अधिकतम करती है।', icon: '🌾' },
    { id: 'rice', name: 'Basmati Rice 1121', nameHi: 'बासमती चावल 1121', suitability: 89, yieldRange: '24–29 q/acre', waterReq: 'High', profitIndex: 'Very High (₹62k/acre)', reason: 'Canal-irrigated Kharif clay-loam provides ideal standing water retention.', reasonHi: 'नहर-सिंचित Kharif चिकनी-दोमट मिट्टी आदर्श जल धारण प्रदान करती है।', icon: '🍚' },
    { id: 'mustard', name: 'Yellow Mustard', nameHi: 'पीली सरसों', suitability: 84, yieldRange: '10–14 q/acre', waterReq: 'Low', profitIndex: 'Medium-High', reason: 'Low water requirement makes it an excellent crop for residual soil moisture.', reasonHi: 'कम पानी की आवश्यकता इसे अवशिष्ट नमी के लिए उत्कृष्ट बनाती है।', icon: '🌼' },
  ],
  maharashtra: [
    { id: 'cotton', name: 'Bt Cotton', nameHi: 'बीटी कपास', suitability: 97, yieldRange: '12–16 q/acre', waterReq: 'Medium', profitIndex: 'High (₹52k/acre)', reason: 'Deep Regur black soil retains monsoon moisture required for boll expansion.', reasonHi: 'गहरी रेगुर काली मिट्टी मानसून की नमी बनाए रखती है जो कपास के लिए आवश्यक है।', icon: '☁️' },
    { id: 'soybean', name: 'Soybean (JS 335)', nameHi: 'सोयाबीन (JS 335)', suitability: 92, yieldRange: '14–19 q/acre', waterReq: 'Moderate', profitIndex: 'High (₹41k/acre)', reason: 'Thrives in well-drained black clay soils during early rain monsoon cycles.', reasonHi: 'शुरुआती मानसून चक्रों के दौरान अच्छी जल निकासी वाली काली मिट्टी में फलता-फूलता है।', icon: '🫘' },
    { id: 'turmeric', name: 'Salem Turmeric', nameHi: 'हल्दी', suitability: 86, yieldRange: '80–110 q/acre', waterReq: 'Medium-High', profitIndex: 'Very High', reason: 'Warm humid climate and rich organic loam suit rhizome development.', reasonHi: 'गर्म आर्द्र जलवायु और समृद्ध कार्बनिक दोमट प्रकंद विकास के अनुकूल है।', icon: '🫚' },
  ],
  up: [
    { id: 'sugarcane', name: 'Sugarcane (Co 0238)', nameHi: 'गन्ना (Co 0238)', suitability: 96, yieldRange: '380–460 q/acre', waterReq: 'High', profitIndex: 'Very High (₹78k/acre)', reason: 'Rich Indo-Gangetic alluvial soil supports deep tap roots and high sucrose density.', reasonHi: 'समृद्ध जलोढ़ मिट्टी गहरी जड़ों और उच्च सुक्रोज का समर्थन करती है।', icon: '🎋' },
    { id: 'wheat', name: 'Rabi Wheat', nameHi: 'रबी गेहूँ', suitability: 93, yieldRange: '44–50 q/acre', waterReq: 'Medium', profitIndex: 'High (₹42k/acre)', reason: 'Optimal soil moisture retention after Kharif paddy harvesting.', reasonHi: 'Kharif धान की कटाई के बाद इष्टतम मिट्टी की नमी बनाए रखना।', icon: '🌾' },
    { id: 'potato', name: 'Kufri Pukhraj Potato', nameHi: 'आलू (कुफरी पुखराज)', suitability: 88, yieldRange: '130–170 q/acre', waterReq: 'Medium', profitIndex: 'High', reason: 'Friable sandy loam allows uninhibited tuber growth in autumn.', reasonHi: 'भुरभुरी रेतीली दोमट शरद ऋतु में निर्बाध कंद विकास की अनुमति देती है।', icon: '🥔' },
  ],
  karnataka: [
    { id: 'ragi', name: 'Finger Millet (Ragi)', nameHi: 'रागी (फिंगर बाजरा)', suitability: 98, yieldRange: '10–14 q/acre', waterReq: 'Low', profitIndex: 'High (₹38k/acre)', reason: 'Red laterite soils and drought resistance make ragi the prime sustainable choice.', reasonHi: 'लाल लैटराइट मिट्टी और सूखा प्रतिरोध रागी को मुख्य टिकाऊ विकल्प बनाते हैं।', icon: '🌿' },
    { id: 'coffee', name: 'Arabica Coffee', nameHi: 'अरेबिका कॉफी', suitability: 91, yieldRange: '900–1300 kg/acre', waterReq: 'High', profitIndex: 'Very High', reason: 'High altitude, shade trees, and acidic loamy soil produce premium grade beans.', reasonHi: 'उच्च ऊंचाई, छायादार पेड़ और अम्लीय दोमट मिट्टी प्रीमियम बीन्स बनाती है।', icon: '☕' },
    { id: 'maize', name: 'Hybrid Maize', nameHi: 'संकर मक्का', suitability: 87, yieldRange: '28–35 q/acre', waterReq: 'Moderate', profitIndex: 'Medium-High', reason: 'Adaptable across red and black loams with high market feed demand.', reasonHi: 'उच्च बाजार मांग के साथ लाल और काली दोमट मिट्टी में अनुकूलनीय।', icon: '🌽' },
  ],
  tn: [
    { id: 'rice', name: 'Ponni Rice', nameHi: 'पोन्नी चावल', suitability: 94, yieldRange: '26–32 q/acre', waterReq: 'High', profitIndex: 'High', reason: 'Kaveri delta alluvial soil supports double-cropped paddy cycles.', reasonHi: 'कावेरी डेल्टा जलोढ़ मिट्टी दोहरी फसल धान चक्रों का समर्थन करती है।', icon: '🍚' },
    { id: 'groundnut', name: 'Groundnut (Peanut)', nameHi: 'मूंगफली', suitability: 90, yieldRange: '18–24 q/acre', waterReq: 'Low-Medium', profitIndex: 'High', reason: 'Friable red sandy loam enables smooth pod formation and clean extraction.', reasonHi: 'भुरभुरी लाल रेतीली दोमट मिट्टी सुचारू फली निर्माण को सक्षम बनाती है।', icon: '🥜' },
  ],
  wb: [
    { id: 'jute', name: 'Golden Jute', nameHi: 'जूट (पटसन)', suitability: 96, yieldRange: '15–20 q/acre', waterReq: 'High', profitIndex: 'High', reason: 'Gangetic delta silt soil and high humidity favor fiber retting.', reasonHi: 'गंगा डेल्टा गाद मिट्टी और उच्च आर्द्रता फाइबर सड़न के अनुकूल हैं।', icon: '🎋' },
    { id: 'rice', name: 'Aman Rice', nameHi: 'अमन चावल', suitability: 93, yieldRange: '25–30 q/acre', waterReq: 'High', profitIndex: 'High', reason: 'Monsoon standing waters in clay loam fields ensure dense grain fills.', reasonHi: 'चिकनी दोमट खेतों में मानसून का पानी सघन दाना भरना सुनिश्चित करता है।', icon: '🍚' },
  ],
  gujarat: [
    { id: 'groundnut', name: 'Saurashtra Groundnut', nameHi: 'सौराष्ट्र मूंगफली', suitability: 96, yieldRange: '20–26 q/acre', waterReq: 'Medium', profitIndex: 'High', reason: 'Calcareous black soil of Saurashtra boosts pod oil content.', reasonHi: 'सौराष्ट्र की चूनेदार काली मिट्टी फली के तेल की मात्रा बढ़ाती है।', icon: '🥜' },
    { id: 'cotton', name: 'Hybrid Cotton', nameHi: 'संकर कपास', suitability: 93, yieldRange: '14–18 q/acre', waterReq: 'Medium', profitIndex: 'High', reason: 'Drip-irrigated medium black soil generates heavy boll yields.', reasonHi: 'ड्रिप-सिंचित मध्यम काली मिट्टी भारी कपास उपज उत्पन्न करती है।', icon: '☁️' },
  ],
}

const SOIL_BOOST: Partial<Record<SoilType, Record<string, number>>> = {
  loamy: { wheat: 6, potato: 5, sugarcane: 4, maize: 3 },
  clay: { rice: 6, tur: 4, jute: 5 },
  sandy: { potato: 6, groundnut: 5, mustard: 4 },
  black: { cotton: 8, soybean: 6, sugarcane: 4, groundnut: 5 },
  red: { ragi: 8, coffee: 5, groundnut: 4 },
}

const SEASON_BOOST: Partial<Record<Season, Record<string, number>>> = {
  kharif: { rice: 6, cotton: 5, soybean: 6, jute: 6, groundnut: 4 },
  rabi: { wheat: 6, potato: 5, mustard: 5, sugarcane: 3 },
  zaid: { potato: 4, sugarcane: 3, maize: 4 },
}

const MOISTURE_BOOST: Partial<Record<MoistureLevel, Record<string, number>>> = {
  low: { ragi: 5, mustard: 4, groundnut: 3 },
  moderate: { wheat: 4, soybean: 4, potato: 4, cotton: 3 },
  high: { rice: 6, sugarcane: 5, jute: 6, coffee: 5 },
}

export function getCropRecommendations(input: RecInput): CropRecommendation[] {
  const base = CROP_DB[input.regionId] ?? CROP_DB.punjab
  return base
    .map((crop) => {
      let score = crop.suitability
      score += SOIL_BOOST[input.soil]?.[crop.id] ?? 0
      score += SEASON_BOOST[input.season]?.[crop.id] ?? 0
      score += MOISTURE_BOOST[input.moisture]?.[crop.id] ?? 0
      return { ...crop, suitability: Math.min(99, Math.max(60, score)) }
    })
    .sort((a, b) => b.suitability - a.suitability)
}

export const SOIL_TYPES: SoilType[] = ['loamy', 'clay', 'sandy', 'black', 'red']
export const SEASONS: Season[] = ['kharif', 'rabi', 'zaid']
export const MOISTURE_LEVELS: MoistureLevel[] = ['low', 'moderate', 'high']
