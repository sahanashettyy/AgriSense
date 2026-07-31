# AgriSense

**Submission for SYNATRIX Hackathon**

---

## Problem Statement Chosen
**AgriSense — AI Farm Companion for Crop Health & Fair Pricing**

### Domain
AgriSense

### Problem Statement
Smallholder farmers in developing agricultural economies face two critical, interconnected challenges:

1. **Unpredictable Crop Yield Losses**: Undetected crop diseases and pathogens cause significant yield losses, often without timely diagnosis or remedial action.
2. **Financial Under-Realization**: Severe financial losses due to asymmetric market pricing information—farmers lack real-time access to fair market rates and sell at unfavorable prices.

Traditional agritech solutions are often segmented (disease detection OR market pricing, not both), internet-heavy, or built for large-scale operations rather than resource-constrained smallholders. AgriSense addresses this gap with an integrated, mobile-first platform.

---

## Team

**Team Name:** BitbyBit 

**Members:** Shreya T and Sahana Shetty

---

## Our Solution

### AgriSense: AI-Native Farm Intelligence & Market Decision Platform

AgriSense is a **full-stack, mobile-first AgriTech platform** designed to serve as an all-in-one agronomist, market analyst, and climate advisor. Built on a modern **Next.js 16** and **Express.js** architecture, AgriSense features a responsive, glassmorphic 3D spatial user interface powered by interactive digital-twin models.

**Key Value Proposition:**
- 🌾 **Detect & Diagnose**: Multi-photo crop disease detection with AI-powered analysis
- 📊 **Predict & Plan**: Financial risk assessment and yield-loss estimation
- 🏪 **Sell Smart**: Data-backed "SELL NOW" or "HOLD" recommendations using real-time market data
- 💬 **Talk Vernacular**: AI agronomist chatbot with speech-to-text and multi-language support
- 📱 **Easy Access**: Passwordless, OTP-based authentication designed for mobile-first onboarding

---

## AI Component

AgriSense integrates genuinely trained AI models and APIs across multiple domains:

### **Computer Vision & Disease Classification**
- **What AI is used:** 
  - **HuggingFace Vision Transformers** for leaf disease classification
  - Multi-modal computer vision algorithms trained on crop pathology datasets
  - Real-time inference on uploaded leaf/plant images
  
- **What it does in your app:**
  - Classifies crop diseases from uploaded photos (e.g., leaf blight, powdery mildew, bacterial spot)
  - Generates severity scores and Field Health Vitality Index
  - Provides automated remedy workflows and treatment recommendations

- **Why we chose this approach:**
  - Open-source, deployable models eliminate API rate limits for resource-constrained regions
  - Transfer-learning models pre-trained on agricultural image datasets ensure domain accuracy
  - Fast, offline-capable inference supports low-bandwidth environments

### **Natural Language Processing & Multilingual Chatbot**
- **What AI is used:**
  - **OpenAI GPT-4o-mini** (via OpenRouter or direct API)
  - **HuggingFace distilbert** for intent classification
  - Speech-to-text via browser APIs (Web Speech API)
  
- **What it does in your app:**
  - Real-time conversational agronomist assistance in 6 regional Indian languages (Hindi, Kannada, Telugu, Tamil, Marathi, English)
  - Context-aware replies based on farmer's field conditions, crops, and local climate
  - Vernacular voice input support for illiterate/semi-literate users

- **Why we chose this approach:**
  - Multi-language support addresses real accessibility barriers for smallholder farmers
  - Combines large LLMs (GPT) with lightweight classifiers (distilbert) for cost efficiency
  - Browser-native speech APIs eliminate dependency on external TTS/STT services

### **Market & Climate Forecasting**
- **What data sources are used:**
  - **Agmarknet API** (Indian government agricultural market prices—live, real-time)
  - **Open-Meteo weather API** (7-day climate forecasts, rainfall predictions)
  - **SoilGrids API** (soil nutrient & moisture data)
  - **Perishability logic engine**: Custom algorithms weighing crop lifespan, temperature sensitivity, storage capacity
  
- **What it does in your app:**
  - Parses 30-day historical mandi prices and volatility trends
  - Integrates 7-day climate forecast with crop perishability windows
  - Outputs data-driven "SELL NOW" or "HOLD" recommendation with confidence scores
  - Projects financial impact of delaying sale vs. immediate harvest

- **Why we chose this approach:**
  - No additional API keys required for government data (Agmarknet is free & open)
  - Combines public weather forecasts with proprietary perishability logic for competitive advantage
  - Deterministic recommendations (not pure black-box ML) build farmer trust in outputs

---

## Tech Stack

### **Frontend**
- **Framework:** Next.js 16 (React 19)
- **Language:** TypeScript 5.7.3
- **Styling:** Tailwind CSS 4.3.3 + PostCSS
- **UI Components:** shadcn/ui, Base UI
- **Animations:** Framer Motion, Tailwind Animate
- **3D Visualization:** Custom Canvas/WebGL (Digital Twin UI)
- **Icons:** Lucide React

### **Backend**
- **Runtime:** Node.js ≥18
- **Framework:** Express.js 4.21.2
- **Language:** JavaScript
- **File Upload:** Multer 2.2.0
- **CORS:** cors 2.8.5
- **Environment:** dotenv 16.4.7

### **AI/ML & External APIs**
- **Computer Vision:** HuggingFace Vision Transformers (disease detection)
- **LLM:** OpenAI GPT-4o-mini (via OpenRouter or direct API)
- **Intent Classification:** HuggingFace distilbert
- **Market Data:** Agmarknet API (Indian government)
- **Weather:** Open-Meteo (7-day forecasts)
- **Soil Data:** SoilGrids API
- **Authentication:** Firebase Phone Auth + Fast2SMS OTP

### **Database/Storage**
- **Session Store:** In-memory (development) / JSON file-based
- **User Data:** Firebase Authentication
- **File Uploads:** Local /uploads directory (production: S3/cloud storage ready)

### **DevOps & Tools**
- **Package Manager:** npm / pnpm
- **Testing:** Smoke test suite (Node.js)
- **Linting:** ESLint

---

## Features Implemented

### **Core Requirements**

#### 1. **Multi-Photo Field Health & Diagnosis**
✅ Upload multiple leaf/crop images  
✅ AI-powered disease classification (HuggingFace CV models)  
✅ Aggregated Field Health Vitality Index  
✅ Remedy workflow generation (pesticide recommendations, treatment steps)  
✅ Disease severity scoring (0-100 scale)  

#### 2. **Yield-Loss & Financial Risk Estimator**
✅ Combine disease severity with field area metrics  
✅ Calculate projected percentage yield loss  
✅ Estimate financial impact (₹/USD) if untreated  
✅ Sensitivity analysis (best-case, worst-case scenarios)  

#### 3. **Mandi Market Analytics & Smart Sell/Hold Engine**
✅ Real-time Agmarknet price parsing (30-day historical data)  
✅ 7-day climate forecast integration (Open-Meteo)  
✅ Crop perishability logic (decay rates, optimal storage conditions)  
✅ "SELL NOW" or "HOLD" recommendation engine  
✅ Confidence scoring & trend analysis  

#### 4. **Vernacular AI Agronomist Chatbot**
✅ Multi-language support (Hindi, Kannada, Telugu, Tamil, Marathi, English)  
✅ Speech-to-text input (browser Web Speech API)  
✅ Context-aware responses (farm history, crop type, local climate)  
✅ Real-time streaming replies (OpenAI integration)  
✅ Fallback chatbot service (distilbert + FAQ database)  

#### 5. **Passwordless Farm Access**
✅ Dual-channel OTP authentication (Firebase + Fast2SMS)  
✅ Mobile-first UI optimized for low-bandwidth regions  
✅ No username/password complexity—single-tap access  
✅ Session persistence across app restart  

### **Bonus Features Attempted**
- 🎨 **Glassmorphic 3D Spatial UI** with digital-twin field visualization
- 📡 **Offline-first caching** (IndexedDB for market prices & weather)
- 🔔 **Push notifications** for market alerts and disease warnings
- 📈 **Historical analytics dashboard** (price trends, yield patterns)

---

## How to Run This Project

### Prerequisites
- **Node.js** ≥ 18
- **npm** or **pnpm**
- Environment variables (see `.env.example`)

### Installation

#### **1. Clone the repository**
```bash
git clone https://github.com/29-codeee/AgriSense.git
cd AgriSense
```

#### **2. Install dependencies**
```bash
# Backend
npm install

# Frontend
npm --prefix frontend install
# or
cd frontend && pnpm install
```

#### **3. Configure environment variables**
```bash
# Copy the example file
cp .env.example .env

# Edit .env with your API keys:
# - FIREBASE_API_KEY (Firebase Phone Auth)
# - FAST2SMS_API_KEY (OTP SMS provider)
# - OPENAI_API_KEY (optional, for enhanced chatbot)
# - OPENAI_BASE_URL (if using OpenRouter or custom endpoint)
```

#### **4. Start the development servers**

**Option A: Run both servers separately (recommended for development)**
```bash
# Terminal 1: Backend (Express.js on port 5000)
npm run dev

# Terminal 2: Frontend (Next.js on port 3000)
npm --prefix frontend run dev
# or
cd frontend && pnpm dev
```

**Option B: Run the full stack**
```bash
npm run dev:frontend  # Starts both backend & frontend in watch mode
```

#### **5. Access the application**
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **API Docs:** http://localhost:5000/api (if implemented)

### **Testing**

Run the smoke test suite:
```bash
npm run smoke
```

This validates:
- Backend server startup
- API endpoint health checks
- Frontend build verification
- Database/auth service connectivity

### **Build for Production**

```bash
# Backend (no build step required for Node.js)
npm start

# Frontend
npm --prefix frontend run build
npm --prefix frontend start
```

---

## Environment Variables Reference

Create a `.env` file in the root directory (see `.env.example`):

```env
PORT=5000
NODE_ENV=development

# OpenAI-compatible API (Optional)
OPENAI_API_KEY=sk-or-v1-...
OPENAI_BASE_URL=https://openrouter.ai/api/v1
OPENAI_MODEL=openai/gpt-4o-mini

# Firebase Phone Auth
FIREBASE_API_KEY=<your-firebase-web-api-key>

# Fast2SMS (OTP provider)
FAST2SMS_API_KEY=<your-fast2sms-api-key>

# Note: Agmarknet, Open-Meteo, and SoilGrids APIs are free and require no keys
```

---

## Project Structure

```
AgriSense/
├── README.md
├── package.json
├── .env.example
├── src/
│   ├── server.js                 # Express server entry point
│   ├── app.js                    # Express app setup
│   ├── controllers/              # Route handlers
│   │   ├── authController.js
│   │   ├── chatbotController.js
│   │   ├── cropRecController.js  # Crop recommendation
│   │   ├── diagnoseController.js # Disease diagnosis
│   │   ├── fieldController.js
│   │   ├── marketController.js   # Mandi pricing & SELL/HOLD
│   │   └── translateController.js
│   ├── services/                 # Business logic
│   │   ├── authStore.js
│   │   ├── chatbotService.js
│   │   ├── cropRecService.js
│   │   ├── diagnoseService.js    # CV + disease classification
│   │   ├── geoService.js
│   │   ├── marketService.js      # Market analytics
│   │   ├── otpService.js         # OTP auth
│   │   ├── soilService.js
│   │   ├── translateService.js   # Multi-language support
│   │   └── weatherService.js     # Climate forecasts
│   ├── routes/
│   │   └── index.js              # API routes
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── upload.js             # File upload handling
│   └── utils/
│       └── response.js
├── frontend/
│   ├── package.json
│   ├── next.config.mjs
│   ├── tsconfig.json
│   ├── app/
│   │   ├── layout.tsx            # Root layout
│   │   ├── page.tsx              # Home/landing
│   │   ├── login/
│   │   ├── register/
│   │   ├── buyer/                # Buyer marketplace
│   │   └── dashboard/            # Main dashboard
│   │       ├── page.tsx          # Dashboard home
│   │       ├── companion/        # AI chatbot
│   │       ├── crop-recommendation/
│   │       ├── field/            # Field 3D twin
│   │       ├── mandi/            # Market pricing
│   │       ├── market/           # Market insights
│   │       ├── sell/             # Smart sell engine
│   │       └── yield/            # Yield & risk analysis
│   ├── components/
│   │   ├── agrisense/            # Custom components
│   │   │   ├── auth-form.tsx
│   │   │   ├── companion-chat.tsx
│   │   │   ├── crop-recommendation.tsx
│   │   │   ├── field-3d-twin.tsx
│   │   │   ├── market-decision-hub.tsx
│   │   │   ├── sell-advisor.tsx
│   │   │   └── yield-risk.tsx
│   │   └── ui/                   # Reusable UI components
│   ├── lib/
│   │   ├── api.ts                # API client
│   │   ├── auth-context.tsx      # Auth state management
│   │   ├── farm-context.tsx      # Farm data state
│   │   ├── language-context.tsx  # i18n state
│   │   └── i18n.ts              # Translations
│   └── public/                   # Static assets
├── scripts/
│   └── smoke-test.js             # Health check tests
├── data/
│   └── mocks.js                  # Mock data for development
└── uploads/                      # Uploaded images (local storage)
```

---

## API Endpoints

### **Authentication**
- `POST /api/auth/register` — Register with phone + OTP
- `POST /api/auth/login` — Login with phone + OTP
- `POST /api/auth/verify-otp` — Verify OTP

### **Disease Diagnosis**
- `POST /api/diagnose/upload` — Upload leaf image & get diagnosis
- `GET /api/diagnose/:fieldId` — Get field diagnosis history

### **Market & Pricing**
- `GET /api/market/prices?crop=rice&state=punjab` — Get live mandi prices
- `POST /api/market/sell-hold` — Get "SELL NOW" or "HOLD" recommendation
- `GET /api/market/forecast` — Get 7-day price forecast

### **Chatbot**
- `POST /api/chatbot/message` — Send message to AI agronomist
- `POST /api/chatbot/voice` — Send audio transcription

### **Field & Crop Data**
- `GET /api/field/:fieldId` — Get field details
- `POST /api/field` — Create new field
- `GET /api/crops` — List supported crops

---

## Deployment

### **Frontend (Vercel)**
```bash
# Automatic deployment via Vercel
# Connect GitHub repo → Vercel → Auto-deploy on push to main
```

### **Backend (Railway/Render)**
```bash
# Set environment variables in hosting platform
# Deploy via git push or Docker container
```

### **Docker (Optional)**
```bash
# Build Docker image (Dockerfile coming soon)
docker build -t agrisense:latest .
docker run -p 5000:3000 agrisense:latest
```

---

## Screenshots & Features in Action

### 🎨 Dashboard Overview - Main Intelligence Hub
**Location:** http://localhost:3000/dashboard

The main dashboard provides a unified interface with 5 core modules:
- 🌾 **Regional AI Crop Recommendation** (Featured) - Optimal crops based on soil, region, moisture & season
- 🔍 **Field Diagnostics** - Digital twin visualization, leaf scans & disease detection  
- 📊 **Market Decision** - Live prices, availability, yield risk & sell/hold recommendations
- 💬 **AI Companion** - Chat assistant for farm queries in vernacular languages
- **Real-time Status Bar** - Location (Maharashtra, IN), Weather (27°C, Heavy rain risk, 86.5mm), Language toggle (English), User role (shreya - seller)

---

### 📊 Market Decision Hub - Smart Sell/Hold Engine
**URL:** http://localhost:3000/dashboard/market

**Features Visible:**
- **Live Mandi Integration:** Shows current Agmarknet prices in real-time
  - Example: Tomatoes @ ₹2,400 per quintal
  - Price trend indicator: -46.67% recent move (visual red warning)
  
- **Crop Selector:** Quick toggle between Tomatoes, Wheat, Onions (multi-crop support)

- **Three Key Metrics Dashboard:**
  1. **💰 CURRENT MANDI PRICE** - Real-time pricing from farmer.in API
  2. **🏪 AVAILABILITY** - Market status & live trading locations (Andhra Pradesh, Karnataka)
  3. **🟢 SELL / HOLD Recommendation Engine:**
     - Bright green "SELL NOW" button when conditions are optimal
     - Risk indicator: "₹2,400 · high rain risk"
     - "VIEW BUYERS" link to connect with bulk buyers
     - Forecast analysis: "High rain risk near Maharashtra (≈86.5 mm next 3 days)"

- **Mandi Price Analytics** - Historical price trends (line chart visualization)
- **Yield & Risk Assessment** - Projected impact analysis if crop not harvested
- **Live Status Badge** - Shows real-time data updates

---

### 🌾 Field Diagnostics - Disease Detection
**URL:** http://localhost:3000/dashboard/field

**AI-Powered Disease Detection Features:**
- Multi-photo leaf image upload interface
- Computer vision analysis using HuggingFace Vision Transformers
- Severity scoring (0-100 scale) for detected diseases
- Remedy workflow generation with treatment recommendations
- Field Health Vitality Index aggregation

---

### 💬 AI Companion Chatbot
**URL:** http://localhost:3000/dashboard/companion

**Multi-language Vernacular Assistant:**
- Real-time chat interface optimized for farmers
- Speech-to-text input (browser Web Speech API)
- Support for 6 regional Indian languages:
  - Hindi, Kannada, Telugu, Tamil, Marathi, English
- Context-aware responses based on farmer's field data
- Powered by OpenAI GPT-4o-mini (with offline fallback)

---

### 🚀 Tech Stack Visualization

**Architecture shown in dashboard:**
- **Backend APIs** running on Express.js (http://localhost:5000)
- **Frontend** Next.js with TypeScript (http://localhost:3000)
- **Real-time data flows** from multiple APIs:
  - Agmarknet (live mandi prices)
  - Open-Meteo (weather forecasts)
  - SoilGrids (soil data)
  - Firebase (authentication)



---

## Future Roadmap

- 🌐 **Farmer Cooperative Network**: Connect farmers for collective selling
- 🛰️ **Satellite Crop Monitoring**: Real-time field health via Sentinel/Landsat
- 💳 **Microfinance Integration**: Post-harvest credit for smallholders
- 🌍 **Multi-Country Expansion**: Adapt for East Africa, Southeast Asia
- 📲 **Offline-First Mobile App**: React Native + local-first sync
- 🏦 **Government Integration**: Link with subsidy & crop insurance schemes

---

## Contributing

We welcome contributions! Please follow these steps:

1. **Fork** the repository
2. **Create a feature branch** (`git checkout -b feature/your-feature`)
3. **Commit your changes** (`git commit -m "Add your feature"`)
4. **Push to the branch** (`git push origin feature/your-feature`)
5. **Open a Pull Request**

### **Code Style**
- Use **ESLint** for JavaScript/TypeScript
- Follow **Prettier** formatting rules
- Add **comments** for complex logic
- Write **tests** for critical features

---

## License

This project is licensed under the **MIT License**—see the [LICENSE](LICENSE) file for details.

---

## Contact & Support

- **GitHub Issues:** [Report bugs or request features](https://github.com/29-codeee/AgriSense/issues)
- **Email:** [contact@agrisense.dev](mailto:contact@agrisense.dev)
- **Twitter:** [@AgriSenseAI](https://twitter.com/AgriSenseAI)

---

## Acknowledgments

- 🙏 **Agmarknet** for free, real-time agricultural market data
- 🙏 **Open-Meteo** for weather forecasting APIs
- 🙏 **HuggingFace** for open-source computer vision & NLP models
- 🙏 **OpenAI** for GPT language models
- 🙏 **Firebase** for authentication infrastructure
- 🙏 **Vercel** & **Next.js** for modern web framework
- 🙏 **Indian Smallholder Farming Community** for inspiration & co-design feedback

---

**Built with ❤️ for smallholder farmers. Empowering yields. Maximizing returns.**

**AgriSense — AI-Native Farm Intelligence & Market Decision Platform**
