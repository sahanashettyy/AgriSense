# 🌾 AgriSense

> ### **AI-Native Farm Intelligence Platform for Smallholder Farmers**
>
> *Detect crop diseases | Forecast market prices | Make smart sell decisions | Chat with an AI agronomist*

[![Live App](https://img.shields.io/badge/🌐-View%20Live%20App-brightgreen?style=flat-square)](https://agri-sense-2odi.vercel.app/)
[![Hackathon](https://img.shields.io/badge/🏆-SYNATRIX%20Hackathon-green?style=flat-square)](https://synatrix.dev)
[![Tech Stack](https://img.shields.io/badge/Stack-Next.js%20%7C%20Express%20%7C%20TypeScript-blue?style=flat-square)]()
[![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

---

## 🌐 Live URL & Deployment
- **Live Application:** [https://agri-sense-2odi.vercel.app/](https://agri-sense-2odi.vercel.app/)

---

## 🎯 The Problem We're Solving

**Smallholder farmers in India struggle with two critical, interconnected challenges:**

| 🌿 Problem | 💔 Impact | ✨ AgriSense Solution |
|-----------|----------|---------------------|
| **Crop Disease Detection** | Undetected diseases cause 30-40% yield losses | Multi-photo AI diagnosis with severity scoring |
| **Market Price Uncertainty** | Farmers lack real-time pricing → sell at 40-50% below fair value | Live mandi data + "SELL NOW/HOLD" recommendations |

**Why existing solutions fail:**
- ❌ Segmented tools (disease detection OR pricing, not both)
- ❌ Internet-heavy platforms unsuitable for low-bandwidth regions
- ❌ Built for large-scale operations, not smallholders
- ❌ No vernacular language support

**AgriSense solution:** An **integrated, mobile-first, AI-native platform** combining disease diagnosis, market analytics, yield forecasting, and vernacular AI assistance in one app.

---

## 👥 Team

**Team Name:** 🚀 **BitbyBit**

| Member | Role |
|--------|------|
| Shreya T | Full-Stack Developer |
| Sahana Shetty | Product & AI Integration |

---

## 💡 Our Solution

### **AgriSense: The All-in-One AI Farm Companion**

A **full-stack, mobile-first AgriTech platform** that combines 5 AI-powered modules into one unified dashboard. Think of it as your personal *agronomist + market analyst + weather advisor* in your pocket.

**Built with:** Next.js 16 (React 19) + Express.js + TypeScript | **UI:** Glassmorphic 3D interactive design | **AI:** HuggingFace CV + OpenAI LLM + Government APIs

### ⚡ 5 Core Features

| Feature | What It Does | Powered By |
|---------|-------------|------------|
| 🔍 **Disease Detector** | Upload leaf photos → get AI diagnosis | HuggingFace Vision Transformers |
| 💰 **Market Decision Hub** | Live mandi prices + "SELL NOW" engine | Agmarknet API + weather forecasts |
| 📈 **Yield Forecaster** | Estimate financial loss if crop untreated | Custom perishability algorithms |
| 💬 **Agronomist Chatbot** | Ask farm questions in Hindi, Kannada, Tamil, etc. | OpenAI GPT-4o-mini + speech-to-text |
| 📱 **One-Tap Login** | No passwords—just phone + OTP | Firebase + Fast2SMS |

**Real Impact Example:**
> *Farmer Arun uploads photos of yellowing rice leaves. AgriSense detects bacterial leaf blight (78% confidence). It recommends applying copper fungicide within 48 hours and projects ₹8,000 savings by acting now vs. ₹25,000 loss if he waits. Same day, mandi prices spike 12%—AgriSense recommends "SELL NOW" with 91% confidence. Arun gets fair price + healthy crop.*

---

## 🤖 AI & Data Integration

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

## 🛠️ Tech Stack

### 🎨 **Frontend**
- **Framework:** Next.js 16 (React 19)
- **Language:** TypeScript 5.7.3
- **Styling:** Tailwind CSS 4.3.3 + PostCSS
- **UI Components:** shadcn/ui, Base UI
- **Animations:** Framer Motion, Tailwind Animate
- **3D Visualization:** Custom Canvas/WebGL (Digital Twin UI)
- **Icons:** Lucide React

### ⚙️ **Backend**
- **Runtime:** Node.js ≥18
- **Framework:** Express.js 4.21.2
- **Language:** JavaScript
- **File Upload:** Multer 2.2.0
- **CORS:** cors 2.8.5
- **Environment:** dotenv 16.4.7

### 🧠 **AI/ML & External APIs**
- **Computer Vision:** HuggingFace Vision Transformers (disease detection)
- **LLM:** OpenAI GPT-4o-mini (via OpenRouter or direct API)
- **Intent Classification:** HuggingFace distilbert
- **Market Data:** Agmarknet API (Indian government)
- **Weather:** Open-Meteo (7-day forecasts)
- **Soil Data:** SoilGrids API
- **Authentication:** Firebase Phone Auth + Fast2SMS OTP

### 💾 **Database/Storage**
- **Session Store:** In-memory (development) / JSON file-based
- **User Data:** Firebase Authentication
- **File Uploads:** Local /uploads directory (production: S3/cloud storage ready)

### 🚀 **DevOps & Tools**
- **Package Manager:** npm / pnpm
- **Testing:** Smoke test suite (Node.js)
- **Linting:** ESLint

---

## ✨ Features Implemented

### ✅ **5 Core Requirements** (All Complete)

<details open>
<summary><b>1. 🔍 Multi-Photo Field Health & Diagnosis</b></summary>

- ✅ Upload multiple leaf/crop images simultaneously
- ✅ AI disease classification (HuggingFace Vision Transformers)
- ✅ Aggregated Field Health Vitality Index
- ✅ Auto-generated remedy workflows with pesticide recommendations
- ✅ Severity scoring (0-100 scale) with visual indicators

</details>

<details open>
<summary><b>2. 📊 Yield-Loss & Financial Risk Estimator</b></summary>

- ✅ Combine disease severity + field area → projected yield loss %
- ✅ Calculate financial impact (₹/USD) if crop left untreated
- ✅ Sensitivity analysis: best-case vs worst-case scenarios
- ✅ Time-to-action analysis (harvest now vs. wait)

</details>

<details open>
<summary><b>3. 💰 Mandi Market Analytics & Smart Sell/Hold Engine</b></summary>

- ✅ Real-time Agmarknet pricing (30-day historical data)
- ✅ 7-day weather forecast integration (Open-Meteo)
- ✅ Crop perishability logic (decay rates, storage conditions)
- ✅ Deterministic "SELL NOW" or "HOLD" recommendations
- ✅ Confidence scoring + price trend analysis

</details>

<details open>
<summary><b>4. 💬 Vernacular AI Agronomist Chatbot</b></summary>

- ✅ 6 regional Indian languages (Hindi, Kannada, Telugu, Tamil, Marathi, English)
- ✅ Speech-to-text voice input (browser Web Speech API)
- ✅ Context-aware responses using farm history
- ✅ Real-time streaming replies (OpenAI GPT-4o-mini)
- ✅ Fallback LLM (distilbert + FAQ database)

</details>

<details open>
<summary><b>5. 📱 Passwordless Farm Access</b></summary>

- ✅ Dual-channel OTP auth (Firebase Phone + Fast2SMS)
- ✅ Mobile-optimized, low-bandwidth compatible UI
- ✅ No passwords—one-tap authentication
- ✅ Session persistence across restarts

</details>

### 🎁 **Bonus Features** (Attempted)

- 🎨 Glassmorphic 3D spatial UI with digital-twin field visualization
- 📡 Offline-first caching (IndexedDB for prices & weather)
- 🔔 Push notifications for market alerts & disease warnings
- 📈 Historical analytics dashboard (price trends, yield patterns)

---

## 🚀 Quick Start

### 📋 Prerequisites
- **Node.js** ≥ 18
- **npm** or **pnpm**
- Environment variables (see `.env.example`)

### 📥 Installation

#### **Step 1: Clone the repository**
```bash
git clone [https://github.com/29-codeee/AgriSense.git](https://github.com/29-codeee/AgriSense.git)
cd AgriSense
