# Xeno Mini CRM - AI-Native Shopper Engagement Platform

A complete Mini CRM for reaching shoppers, built for the Xeno engineering take-home assignment.

## 🚀 Quick Start (Windows)

Double-click `Xeno-CRM-Setup.bat` - it will create everything and open the app!

## 📋 Features

- **Customer Management** - View, search, and manage 20+ seeded customers
- **Order Tracking** - View all orders with details
- **Audience Segments** - Create segments with AI-powered suggestions
- **Campaigns** - Create and send personalized campaigns via WhatsApp/SMS/Email/RCS
- **Analytics** - Track delivery, open, click rates and attribution
- **AI Assistant** - Natural language chat for CRM operations

## 🏗️ Architecture

```
├── backend/          # CRM API (Express.js) - Port 3001
├── channel-service/ # Channel stub (simulates delivery) - Port 3002  
└── index.html       # Frontend (React via CDN)
```

## 🔧 Manual Setup

### Prerequisites
- Node.js installed (https://nodejs.org)

### Running Services

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm start
# Runs on http://localhost:3001
```

**Terminal 2 - Channel Service:**
```bash
cd channel-service
npm install
npm start
# Runs on http://localhost:3002
```

**Terminal 3 - Frontend:**
Simply open `index.html` in your browser

## 🎯 AI-Native Features

- **AI Chat Assistant**: Ask questions in natural language
- **AI Segment Suggestions**: Get intelligent segment recommendations
- **AI Message Drafting**: Auto-generate campaign messages
- **Channel Recommendations**: AI suggests best channel for campaigns

## 📊 Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/customers` | List all customers |
| `GET /api/orders` | List all orders |
| `GET /api/segments` | List audience segments |
| `POST /api/segments` | Create new segment |
| `GET /api/campaigns` | List campaigns |
| `POST /api/campaigns` | Create campaign |
| `POST /api/campaigns/:id/send` | Send campaign |
| `GET /api/analytics/overview` | Dashboard stats |
| `GET /api/analytics/campaign-performance` | Campaign metrics |
| `POST /api/ai/chat` | AI chat assistant |
| `POST /api/ai/draft-message` | AI message generator |

## 🎬 Demo Flow

1. Open the app → Dashboard shows overview
2. Go to **Segments** → Click "AI Suggest" for ideas
3. Go to **Campaigns** → Create new campaign
4. Click **Send** → Channel service simulates delivery
5. Watch **Analytics** → See delivery/open/click rates update
6. Use **AI Chat** → Ask "show me high value customers"

## 📝 Assignment Requirements Met

✅ Ingest data (customers + orders seeded)  
✅ Segment shoppers (create custom segments)  
✅ Send personalized communications (via channel service)  
✅ Performance insights (delivery, open, click rates)  
✅ AI-native features (chat, suggestions, drafting)  
✅ Two-service architecture with callbacks  

## 📄 License

MIT
