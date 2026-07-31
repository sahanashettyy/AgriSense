export type Locale = 'en' | 'hi' | 'kn' | 'te' | 'ta' | 'mr'

export const LOCALES: { id: Locale; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिंदी' },
  { id: 'kn', label: 'ಕನ್ನಡ' },
  { id: 'te', label: 'తెలుగు' },
  { id: 'ta', label: 'தமிழ்' },
  { id: 'mr', label: 'मराठी' },
]

const baseEn = {
  // Brand name
  brandName: 'AgriSense',
  appTitle: 'AgriSense — AI-Native Farm Intelligence',

  // Welcome
  welcomeTagline: 'AI-Native Regional Crop & Farm Intelligence',
  welcomeSubtitle:
    'Precision soil analytics, regional crop recommendation, mandi forecasts, and yield protection tailored for Indian smallholders.',
  enterDashboard: 'Enter Dashboard',
  scrollHint: 'Powered by multi-tier soil & climate models',

  // Nav
  navOverview: 'Overview',
  navField: 'Field Diagnostics',
  navCrop: 'Crop Recommendation',
  navMarket: 'Market Decision',
  navYield: 'Yield & Risk',
  navMandi: 'Mandi Analytics',
  navSell: 'Sell Advisor',
  navCompanion: 'AI Companion',

  // Header
  headerTagline: 'Farm intelligence, in your language',
  aiNative: 'AI Native',

  // Dashboard overview
  dashboardTitle: 'Command Center',
  dashboardSubtitle: 'Select a module to explore your farm intelligence suite.',
  openModule: 'Open module',

  // Field
  fieldTitle: 'Field 4B — Tomato Block',
  fieldDesc: 'Real-time soil, moisture, and canopy health mapped across your 2.4-acre plot.',
  liveTwin: 'Live Digital Twin',
  leafDiagnostics: 'Leaf Diagnostics',
  dragDrop: 'Drag & drop up to 5 leaf photos',
  orTap: 'or tap to browse',
  overallHealth: 'Overall Field Health',
  goodCondition: 'Good condition',
  aggregatedFrom: 'Aggregated from',
  scans: 'scans',
  scan: 'scan',
  detectedIssue: 'Detected Issue',
  earlyBlight: 'Tomato Early Blight',
  confidence: 'confidence',

  // Crop recommendation
  cropRecTitle: 'Regional AI Crop Recommendation Engine',
  cropRecSubtitle: 'Recommends optimal crops based on soil, region, moisture, and season',
  selectRegion: 'Region',
  selectSoil: 'Soil Type',
  selectSeason: 'Season',
  moistureLevel: 'Moisture Level',
  getRecommendations: 'Get Recommendations',
  topRecommendations: 'Top Crop Recommendations',
  suitability: 'Suitability',
  expectedYield: 'Expected Yield',
  whyRecommended: 'Why recommended',
  soilTypes: {
    loamy: 'Loamy Soil',
    clay: 'Clay Soil',
    sandy: 'Sandy Soil',
    black: 'Black (Regur) Soil',
    red: 'Red Laterite Soil',
  },
  seasons: {
    kharif: 'Kharif (Jun–Oct)',
    rabi: 'Rabi (Nov–Mar)',
    zaid: 'Zaid (Apr–Jun)',
  },
  moistureLevels: {
    low: 'Low (<40%)',
    moderate: 'Moderate (40–70%)',
    high: 'High (>70%)',
  },

  // Yield
  yieldTitle: 'Yield-Loss & Financial Risk',
  actionNeeded: 'Action needed',
  yieldImpact: 'Estimated potential yield impact if untreated',
  atRisk: 'At-risk revenue',
  ifNoTreatment: 'if no treatment applied',
  protected: 'Protected revenue',
  afterAction: 'after early action',
  low: 'Low',
  moderate: 'Moderate',
  severe: 'Severe',

  // Mandi
  mandiTitle: 'Mandi Price Analytics',
  mandiSubtitle: '30-day history vs. 7-day AI forecast',
  currentPrice: 'Current Mandi Price',
  perQuintal: '/quintal',
  expected7d: 'expected (7d)',
  forecast: 'Forecast',
  hoverChart: 'Hover the chart to inspect daily prices',
  historical: 'Historical',
  predicted: 'Predicted',

  // Sell
  sellTitle: 'Smart Sell / Hold Advisor',
  sellNow: 'SELL NOW',
  highConfidence: 'High confidence',
  priceMomentum: 'Price momentum',
  weatherAlert: 'Weather alert',
  perishability: 'Perishability',
  thisWeek: 'this week',
  heavyRain: 'Heavy rain in 48 hrs',
  shelfLife: 'Shelf life: 4 days',
  sellSummary:
    'Prices are near a weekly peak and heavy rain is coming in two days, which could damage your ripe tomatoes. Since they only stay fresh for about 4 more days, selling today locks in the best price and avoids spoilage.',
  sellHighlight: 'selling today locks in the best price',

  // Companion
  companion: 'Companion',
  companionTitle: 'AgriSense Companion',
  companionOnline: 'Online',
  askPlaceholder: 'Ask about crops, prices, weather…',
  quickPrompt1: 'How to prepare neem pesticide?',
  quickPrompt2: 'Which nearest Mandi pays best?',
  quickPrompt3: 'Should I harvest today?',
  initialGreeting:
    'Namaste! I am your AgriSense Companion. Ask me about crop care, mandi prices, or regional soil recommendations.',

  // Module cards
  moduleField: 'Field Diagnostics',
  moduleFieldDesc: 'Digital twin, leaf scans & disease detection',
  moduleCrop: 'Regional AI Crop Recommendation',
  moduleCropDesc: 'Optimal crops based on soil, region, moisture & season',
  moduleMarket: 'Market Decision',
  moduleMarketDesc: 'Live prices, availability, yield risk & sell/hold',
  moduleYield: 'Yield & Risk',
  moduleYieldDesc: 'Financial impact of untreated issues',
  moduleMandi: 'Mandi Analytics',
  moduleMandiDesc: 'Price trends and 7-day forecasts',
  moduleSell: 'Sell Advisor',
  moduleSellDesc: 'Smart sell-or-hold decisions',
  moduleCompanion: 'AI Companion',
  moduleCompanionDesc: 'Chat assistant for farm queries',
}

const translations: Record<Locale, typeof baseEn> = {
  en: baseEn,
  hi: {
    ...baseEn,
    welcomeTagline: 'एआई-संचालित क्षेत्रीय फसल और कृषि बुद्धिमत्ता',
    welcomeSubtitle:
      'सटीक मिट्टी विश्लेषण, क्षेत्रीय फसल सिफारिश, मंडी पूर्वानुमान और भारतीय किसानों के लिए उपज सुरक्षा।',
    enterDashboard: 'डैशबोर्ड में जाएँ',
    scrollHint: 'क्षेत्रीय मिट्टी और जलवायु मॉडल द्वारा संचालित',

    navOverview: 'अवलोकन',
    navField: 'खेत निदान',
    navCrop: 'फसल सिफारिश',
    navMarket: 'बाजार निर्णय',
    navYield: 'उपज और जोखिम',
    navMandi: 'मंडी विश्लेषण',
    navSell: 'बिक्री सलाहकार',
    navCompanion: 'एआई साथी',

    headerTagline: 'आपकी अपनी भाषा में कृषि बुद्धिमत्ता',
    aiNative: 'एआई नेटिव',

    dashboardTitle: 'कमांड सेंटर',
    dashboardSubtitle: 'अपने कृषि बुद्धिमत्ता सूट का कोई मॉड्यूल चुनें।',
    openModule: 'मॉड्यूल खोलें',

    fieldTitle: 'खेत 4B — टमाटर ब्लॉक',
    fieldDesc: '2.4 एकड़ में वास्तविक समय मिट्टी, नमी और स्वास्थ्य मानचित्र।',
    liveTwin: 'लाइव डिजिटल ट्विन',
    leafDiagnostics: 'पत्ती निदान',
    dragDrop: '5 तक पत्ती फ़ोटो खींचें और छोड़ें',
    orTap: 'या ब्राउज़ करने के लिए टैप करें',
    overallHealth: 'समग्र खेत स्वास्थ्य',
    goodCondition: 'अच्छी स्थिति',
    aggregatedFrom: 'से संकलित',
    scans: 'स्कैन',
    scan: 'स्कैन',
    detectedIssue: 'पता चला मुद्दा',
    earlyBlight: 'टमाटर अर्ली ब्लाइट',
    confidence: 'विश्वास',

    cropRecTitle: 'क्षेत्रीय एआई फसल सिफारिश इंजन',
    cropRecSubtitle: 'मिट्टी, क्षेत्र, नमी और मौसम के आधार पर सर्वोत्तम फसल',
    selectRegion: 'क्षेत्र',
    selectSoil: 'मिट्टी का प्रकार',
    selectSeason: 'मौसम',
    moistureLevel: 'नमी स्तर',
    getRecommendations: 'सिफारिशें प्राप्त करें',
    topRecommendations: 'शीर्ष फसल सिफारिशें',
    suitability: 'उपयुक्तता',
    expectedYield: 'अपेक्षित उपज',
    whyRecommended: 'क्यों सिफारिश',

    yieldTitle: 'उपज-हानि और वित्तीय जोखिम',
    actionNeeded: 'कार्रवाई आवश्यक',
    yieldImpact: 'अनुपचारित होने पर अनुमानित उपज प्रभाव',
    atRisk: 'जोखिम में राजस्व',
    ifNoTreatment: 'यदि कोई उपचार नहीं',
    protected: 'संरक्षित राजस्व',
    afterAction: 'शीघ्र कार्रवाई के बाद',

    mandiTitle: 'मंडी मूल्य विश्लेषण',
    mandiSubtitle: '30-दिन इतिहास बनाम 7-दिन एआई पूर्वानुमान',
    currentPrice: 'वर्तमान मंडी मूल्य',
    perQuintal: '/क्विंटल',
    expected7d: 'अपेक्षित (7d)',
    forecast: 'पूर्वानुमान',
    hoverChart: 'दैनिक मूल्य देखने के लिए चार्ट पर होवर करें',

    sellTitle: 'स्मार्ट बिक्री / होल्ड सलाहकार',
    sellNow: 'अभी बेचें',
    highConfidence: 'उच्च विश्वास',
    priceMomentum: 'मूल्य गति',
    weatherAlert: 'मौसम चेतावनी',
    perishability: 'नाश होने की दर',
    thisWeek: 'इस सप्ताह',
    heavyRain: '48 घंटे में भारी बारिश',
    shelfLife: 'शेल्फ लाइफ: 4 दिन',
    sellSummary:
      'मूल्य साप्ताहिक चरम के पास हैं और दो दिन में भारी बारिश आ रही है। आज बेचने से सर्वोत्तम मूल्य मिलता है।',
    sellHighlight: 'आज बेचने से सर्वोत्तम मूल्य मिलता है',

    companion: 'साथी',
    companionTitle: 'AgriSense साथी',
    companionOnline: 'ऑनलाइन',
    askPlaceholder: 'फसल, मूल्य, मौसम के बारे में पूछें…',
    quickPrompt1: 'नीम कीटनाशक कैसे बनाएँ?',
    quickPrompt2: 'कौन सी नजदीकी मंडी सबसे अच्छा भुगतान करती है?',
    quickPrompt3: 'क्या मुझे आज कटाई करनी चाहिए?',
    initialGreeting:
      'नमस्ते! मैं आपका AgriSense साथी हूँ। फसल देखभाल, मंडी मूल्य या क्षेत्रीय सिफारिशों के बारे में पूछें।',

    moduleField: 'खेत निदान',
    moduleFieldDesc: 'डिजिटल ट्विन, पत्ती स्कैन और रोग पहचान',
    moduleCrop: 'क्षेत्रीय एआई फसल सिफारिश',
    moduleCropDesc: 'मिट्टी, क्षेत्र, नमी और मौसम द्वारा सर्वोत्तम फसल',
    moduleMarket: 'बाजार निर्णय',
    moduleMarketDesc: 'लाइव मूल्य, उपलब्धता, उपज जोखिम और बेचें/रोकें',
    moduleYield: 'उपज और जोखिम',
    moduleYieldDesc: 'अनुपचारित मुद्दों का वित्तीय प्रभाव',
    moduleMandi: 'मंडी विश्लेषण',
    moduleMandiDesc: 'मूल्य रुझान और 7-दिन पूर्वानुमान',
    moduleSell: 'बिक्री सलाहकार',
    moduleSellDesc: 'स्मार्ट बिक्री-या-होल्ड निर्णय',
    moduleCompanion: 'एआई साथी',
    moduleCompanionDesc: 'कृषि प्रश्नों के लिए चैट सहायक',
  },
  kn: {
    ...baseEn,
    welcomeTagline: 'ಎಐ-ಚಾಲಿತ ಪ್ರಾದೇಶಿಕ ಬೆಳೆ ಮತ್ತು ಕೃಷಿ ಮಾಹಿತಿ',
    welcomeSubtitle: 'ನಿಖರ ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ, ಪ್ರಾದೇಶಿಕ ಬೆಳೆ ಶಿಫಾರಸು ಮತ್ತು ಮಂಡಿ ಮುನ್ಸೂಚನೆ.',
    enterDashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಪ್ರವೇಶಿಸಿ',
    scrollHint: 'ಪ್ರಾದೇಶಿಕ ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನ ಮಾದರಿಗಳ ಮೂಲಕ ಚಾಲಿತ',
    navOverview: 'ಅವಲೋಕನ',
    navField: 'ಕ್ಷೇತ್ರ ರೋಗನಿರ್ಣಯ',
    navCrop: 'ಬೆಳೆ ಶಿಫಾರಸು',
    navYield: 'ಇಳುವರಿ ಮತ್ತು ಅಪಾಯ',
    navMandi: 'ಮಂಡಿ ವಿಶ್ಲೇಷಣೆ',
    navSell: 'ಮಾರಾಟ ಸಲಹೆಗಾರ',
    navCompanion: 'ಎಐ ಸಹಾಯಕ',
    cropRecTitle: 'ಪ್ರಾದೇಶಿಕ ಎಐ ಬೆಳೆ ಶಿಫಾರಸು ಇಂಜಿನ್',
    cropRecSubtitle: 'ಮಣ್ಣು, ಪ್ರದೇಶ, ತೇವಾಂಶ ಮತ್ತು ಋತುವಿನ ಆಧಾರದ ಮೇಲೆ ಅತ್ಯುತ್ತಮ ಬೆಳೆಗಳು',
    getRecommendations: 'ಶಿಫಾರಸುಗಳನ್ನು ಪಡೆಯಿರಿ',
    topRecommendations: 'ಉನ್ನತ ಬೆಳೆ ಶಿಫಾರಸುಗಳು',
    initialGreeting: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ AgriSense ಸಹಾಯಕ. ಕೃಷಿ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ.',
  },
  te: {
    ...baseEn,
    welcomeTagline: 'AI- ఆధారిత ప్రాంతీయ పంట & వ్యవసాయ మేధస్సు',
    welcomeSubtitle: 'ఖచ్చితమైన నేల విశ్లేషణ, ప్రాంతీయ పంట సిఫార్సు మరియు మండి అంచనాలు.',
    enterDashboard: 'డాష్‌బోర్డ్‌లోకి ప్రవేశించండి',
    scrollHint: 'ప్రాంతీయ నేల మరియు వాతావరణ నమూనాల ఆధారంగా',
    navOverview: 'అవలోకనం',
    navField: 'పొలం నిర్ధారణ',
    navCrop: 'పంట సిఫార్సు',
    navYield: 'దిగుబడి & ప్రమాదం',
    navMandi: 'మండి విశ్లేషణ',
    navSell: 'అమ్మకం సలహాదారు',
    navCompanion: 'AI సహచరుడు',
    cropRecTitle: 'ప్రాంతీయ AI పంట సిఫార్సు ఇంజిన్',
    cropRecSubtitle: 'నేల, ప్రాంతం, తేమ మరియు సీజన్ ఆధారంగా ఉత్తమ పంటలు',
    getRecommendations: 'సిఫార్సులు పొందండి',
    topRecommendations: 'ముఖ్యమైన పంట సిఫార్సులు',
    initialGreeting: 'నమస్కారం! నేను మీ AgriSense సహచరుడిని. వ్యవసాయ సందేహాలు అడగండి.',
  },
  ta: {
    ...baseEn,
    welcomeTagline: 'AI- சார்ந்த பிராந்திய பயிர் மற்றும் விவசாய நுண்ணறிவு',
    welcomeSubtitle: 'துல்லியமான மண் பகுப்பாய்வு, பிராந்திய பயிர் பரிந்துரை மற்றும் சந்தை கணிப்புகள்.',
    enterDashboard: 'டாஷ்போர்டில் நுழையவும்',
    scrollHint: 'பிராந்திய மண் மற்றும் காலநிலை மாதிரிகள் மூலம் இயக்கப்படுகிறது',
    navOverview: 'மேலோட்டப் பார்வை',
    navField: 'நில கண்டறிதல்',
    navCrop: 'பயிர் பரிந்துரை',
    navYield: 'மகசூல் & ஆபத்து',
    navMandi: 'சந்தை பகுப்பாய்வு',
    navSell: 'விற்பனை ஆலோசகர்',
    navCompanion: 'AI உதவியாளர்',
    cropRecTitle: 'பிராந்திய AI பயிர் பரிந்துரை இயந்திரம்',
    cropRecSubtitle: 'மண், பிராந்தியம், ஈரம் மற்றும் பருவத்தின் அடிப்படையில் சிறந்த பயிர்கள்',
    getRecommendations: 'பரிந்துரைகளைப் பெறுங்கள்',
    topRecommendations: 'முக்கிய பயிர் பரிந்துரைகள்',
    initialGreeting: 'வணக்கம்! நான் உங்கள் AgriSense உதவியாளர். விவசாய கேள்விகளைக் கேளுங்கள்.',
  },
  mr: {
    ...baseEn,
    welcomeTagline: 'एआय-संचालित प्रादेशिक पिके आणि कृषी बुद्धिमत्ता',
    welcomeSubtitle: 'संतुलित माती विश्लेषण, प्रादेशिक पीक शिफारस आणि बाजार अंदाज.',
    enterDashboard: 'डॅशबोर्डवर जा',
    scrollHint: 'प्रादेशिक माती आणि हवामान मॉडेलद्वारे संचालित',
    navOverview: 'आढावा',
    navField: 'शेत निदान',
    navCrop: 'पीक शिफारस',
    navYield: 'उत्पन्न आणि धोका',
    navMandi: 'बाजार विश्लेषण',
    navSell: 'विक्री सल्लागार',
    navCompanion: 'एआय साथीदार',
    cropRecTitle: 'प्रादेशिक एआय पीक शिफारस इंजिन',
    cropRecSubtitle: 'माती, प्रदेश, ओलावा आणि ऋतूवर आधारित सर्वोत्तम पिके',
    getRecommendations: 'शिफारसी मिळवा',
    topRecommendations: 'प्रमुख पीक शिफारसी',
    initialGreeting: 'नमस्कार! मी तुमचा AgriSense साथीदार आहे. शेतीविषयक प्रश्न विचारा.',
  },
}

export type TranslationKey = keyof typeof baseEn

export function t(locale: Locale, key: TranslationKey): string {
  const locObj = translations[locale] ?? translations.en
  const val = locObj[key]
  if (typeof val === 'string') return val
  return baseEn[key] as string
}

export function tNested(locale: Locale, group: 'soilTypes' | 'seasons' | 'moistureLevels', key: string): string {
  const locObj = translations[locale] ?? translations.en
  const groupData = locObj[group] as unknown as Record<string, string>
  if (groupData && groupData[key]) return groupData[key]
  const fallbackData = baseEn[group] as unknown as Record<string, string>
  return fallbackData[key] ?? key
}

export function getInitialMessage(locale: Locale): string {
  return t(locale, 'initialGreeting')
}

export function getQuickPrompts(locale: Locale): string[] {
  return [t(locale, 'quickPrompt1'), t(locale, 'quickPrompt2'), t(locale, 'quickPrompt3')]
}
