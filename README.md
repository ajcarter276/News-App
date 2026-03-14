# The Digest — AI-Powered News App

A mobile-first news digest app that delivers real-time news with AI-powered summaries using the **Communication Pyramid** framework. Built with Expo (React Native) and Claude.

---

## Features

- **📡 Real-time news** — Live feeds via Google News RSS (no API key required)
- **🤖 AI Digest Headlines** — Claude rewrites headlines to be punchy and direct
- **🔺 Communication Pyramid** — Every story distilled: Impact → Key Facts → Context → Implications
- **🌍 Multiple Categories** — Top Stories, National (US), World, Local
- **📍 Local News** — Set your city to get hyper-local coverage
- **🗞 Multiple Sources** — See how different outlets cover the same story
- **📱 Mobile-optimized** — Dark news aesthetic with Playfair Display + Inter typography
- **⚡ Fast** — Articles load instantly; AI enrichment happens in background

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and add your **Anthropic API key** (required for AI features):

```
EXPO_PUBLIC_ANTHROPIC_API_KEY=sk-ant-...
```

> **Without the key:** The app still works, showing original headlines and descriptions. AI features (digest headlines, pyramid summaries, source comparison) require the key.

### 3. Create placeholder assets

```bash
mkdir -p assets
# Add icon.png (1024×1024), splash.png (1284×2778), adaptive-icon.png (1024×1024)
# For quick start, any image will work
```

### 4. Run the app

```bash
# iOS simulator
npm run ios

# Android emulator
npm run android

# Expo Go (scan QR code)
npm start
```

---

## Architecture

```
app/
├── _layout.tsx          # Root layout (fonts, navigation)
├── index.tsx            # Home screen (feed + categories)
└── article/[id].tsx     # Article detail (pyramid view)

src/
├── types/index.ts       # TypeScript interfaces
├── theme/index.ts       # Design tokens (colors, typography, spacing)
├── services/
│   ├── rssService.ts    # Google News RSS parser
│   └── aiService.ts     # Claude API integration
├── hooks/
│   ├── useNews.ts       # News feed data + AI enrichment
│   └── useArticleDetail.ts  # Per-article pyramid analysis
└── components/
    ├── Header.tsx        # App masthead
    ├── CategoryTabs.tsx  # Navigation tabs
    ├── NewsCard.tsx      # Article card (standard + lead)
    ├── LoadingCard.tsx   # Skeleton loading states
    ├── PyramidView.tsx   # Communication pyramid display
    └── SourceComparison.tsx  # Multiple sources view
```

---

## Communication Pyramid Framework

Each article is processed through 5 layers:

| Layer | Content | Where shown |
|-------|---------|-------------|
| **Digest Headline** | Punchy, direct, scandalous (factual) | Card + Detail |
| **Short Summary** | 2–3 sentences, most important first | Card |
| **Impact Statement** | Single most critical fact | Detail top |
| **Key Facts** | 3–5 bullet points | Detail |
| **Context + Implications** | Why it matters + what's next | Detail |

---

## News Sources

The app uses **Google News RSS feeds** — no API key required, works on mobile:

- **Top Stories**: `news.google.com/rss?hl=en-US&gl=US&ceid=US:en`
- **National**: `news.google.com/rss/headlines/section/topic/NATION`
- **World**: `news.google.com/rss/headlines/section/topic/WORLD`
- **Local**: `news.google.com/rss/headlines/section/geo/{city}`

Google News aggregates from hundreds of sources (Reuters, AP, BBC, NYT, WSJ, etc.) and naturally groups related articles together — enabling the multi-source comparison feature.

---

## AI Model

Powered by **Claude Opus 4.6** via the Anthropic API:

- Batch processing: 8 articles per API call for efficiency
- Background enrichment: Articles show immediately, AI updates asynchronously
- Graceful degradation: Original content shown if AI unavailable
- Caching: AI-processed articles cached for 10 minutes

---

## Typography

News-industry best practices:
- **Playfair Display Bold** — Headlines (authoritative, readable)
- **Inter** — Body text and UI labels (clean, modern)
- Strict type hierarchy with 6 distinct sizes
- High contrast on dark backgrounds

---

## Customization

### Add more categories
Edit `src/services/rssService.ts` — add entries to `RSS_URLS`.

### Change news sources
Swap Google News RSS URLs for any RSS feed (BBC, Reuters, etc.).

### Adjust AI prompts
Edit `src/services/aiService.ts` — `processArticlesBatch()` and `generateArticleDetail()`.
