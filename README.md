# 🥗 MealChain

**Blockchain-powered food waste reduction through prepaid meal subscriptions and predictive scheduling.**

MealChain connects customers, restaurants, and sustainability goals on a single platform. Users buy monthly meal packages, schedule meals in advance, and restaurants receive predictive demand analytics to prepare exactly what's needed — reducing food waste by up to 40%.

---

## 🚀 Quick Start

```bash
# Clone and start everything with Docker
docker compose up -d

# Frontend:  http://localhost:3000
# Backend:   http://localhost:3001
# Database:  postgresql://mealchain:mealchain@localhost:5432/mealchain
```

### Local Development (without Docker)

```bash
# Install root dependencies
npm install

# Backend
cd backend && npm install && npx prisma migrate dev && npx prisma db seed && npm run dev

# Frontend (separate terminal)
cd frontend && npm install && npm run dev
```

---

## 🏗️ Architecture

```
mealchain/
├── backend/          # Node.js + Express + Prisma
│   ├── prisma/       # Schema & migrations
│   └── src/
│       ├── routes/   # REST API endpoints
│       ├── services/ # Mock blockchain & AI
│       └── middleware/
├── frontend/         # Next.js 15 + React + TypeScript
│   └── src/
│       ├── app/      # App Router pages
│       ├── components/
│       ├── store/    # Zustand state
│       └── lib/      # API client & utils
├── docker-compose.yml
└── .env.example
```

---

## 🧑‍💻 User Types

| Role | Description |
|------|-------------|
| **Customer** | Buys meal packages, schedules meals, tracks nutrition & sustainability impact |
| **Restaurant** | Manages menu, time slots, views predictive demand analytics |
| **Admin** | Platform oversight, restaurant approval, transaction monitoring |

---

## ✨ Core Features

### For Customers
- 📦 Monthly meal package purchase
- 📅 Restaurant + meal type + date/time scheduling
- 📊 Dashboard with remaining meals, upcoming reservations, nutrition stats
- 🏆 Reward points earned per meal
- 📱 QR code meal validation
- 🌱 Sustainability impact: meals saved, waste reduced, CO₂ estimate
- 🤖 AI-powered meal recommendations

### For Restaurants
- 📈 Predictive demand analytics dashboard
- 🍽️ Meal CRUD management
- ⏰ Time slot & capacity management
- 📋 Upcoming reservations view
- 💰 Revenue analytics
- ♻️ Waste reduction tracking
- 📱 QR code scanner (simulated)

### For Admins
- 👥 User management
- 🏪 Restaurant approval workflow
- 📊 Platform-wide analytics
- 💳 Transaction overview
- 🔗 Smart contract status (mock)
- 🛡️ Fraud detection placeholder

---

## 🔗 Blockchain (Simulated)

- Wallet-based authentication (Phantom/Solana compatible)
- Meal package tokenization (mock SPL token)
- Reward token placeholder
- Transparent transaction log
- Colosseum/Solana ecosystem compatibility

> **Note:** This MVP uses mocked blockchain interactions. Real smart contract integration requires deploying to Solana devnet/mainnet.

---

## 🤖 AI Features (Mock)

- Meal recommendation engine
- Demand forecasting
- Nutritional suggestions
- Predictive analytics

> **Note:** AI endpoints return realistic mock data. Connect a real OpenAI-compatible API by updating environment variables.

---

## 🎨 Design Tokens

| Token | Value |
|-------|-------|
| Primary Green | `#16A34A` (green-600) |
| Accent Orange | `#EA580C` (orange-600) |
| Background | `#FAFAF5` (warm off-white) |
| Surface | `#FFFFFF` |
| Text Primary | `#1C1917` (stone-900) |

---

## 📦 Tech Stack

- **Frontend:** Next.js 15, React 18, TypeScript, TailwindCSS, shadcn/ui, Zustand, Recharts
- **Backend:** Node.js, Express, TypeScript, Prisma ORM
- **Database:** PostgreSQL 16
- **Infrastructure:** Docker, Docker Compose
- **Blockchain:** Solana/Colosseum compatible (mock)

---

## 📄 License

MIT — Built for hackathon demo purposes.
