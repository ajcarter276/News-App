import { useState, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Article, NewsCategory } from '../types';
import { fetchNews } from '../services/rssService';
import { processArticlesBatch, isAIConfigured } from '../services/aiService';

const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

interface NewsState {
  articles: Article[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  aiProcessing: boolean;
}

function cacheKey(category: NewsCategory, localCity?: string) {
  return `news_cache_${category}_${localCity ?? 'default'}`;
}

async function loadCache(key: string): Promise<Article[] | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    const { articles, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp > CACHE_TTL) return null;
    return articles as Article[];
  } catch {
    return null;
  }
}

async function saveCache(key: string, articles: Article[]) {
  try {
    await AsyncStorage.setItem(
      key,
      JSON.stringify({ articles, timestamp: Date.now() })
    );
  } catch {
    // Cache write failures are non-fatal
  }
}

export function useNews(category: NewsCategory, localCity?: string) {
  const [state, setState] = useState<NewsState>({
    articles: [],
    loading: true,
    refreshing: false,
    error: null,
    aiProcessing: false,
  });

  // Track current fetch to avoid stale updates
  const fetchId = useRef(0);

  const load = useCallback(
    async (isRefresh = false) => {
      const id = ++fetchId.current;

      setState((s) => ({
        ...s,
        loading: !isRefresh,
        refreshing: isRefresh,
        error: null,
      }));

      try {
        // Try cache first (unless refreshing)
        if (!isRefresh) {
          const cached = await loadCache(cacheKey(category, localCity));
          if (cached && id === fetchId.current) {
            setState((s) => ({ ...s, articles: cached, loading: false }));
            // Still refresh AI in background if needed
            if (isAIConfigured() && cached.some((a) => !a.digestHeadline)) {
              enrichWithAI(cached, id);
            }
            return;
          }
        }

        // Fetch fresh articles
        const articles = await fetchNews(category, localCity);
        if (id !== fetchId.current) return;

        setState((s) => ({
          ...s,
          articles,
          loading: false,
          refreshing: false,
        }));

        // Kick off AI enrichment
        if (isAIConfigured()) {
          enrichWithAI(articles, id);
        } else {
          // Cache raw articles
          await saveCache(cacheKey(category, localCity), articles);
        }
      } catch (err) {
        if (id !== fetchId.current) return;
        setState((s) => ({
          ...s,
          loading: false,
          refreshing: false,
          error: err instanceof Error ? err.message : 'Failed to load news',
        }));
      }
    },
    [category, localCity]
  );

  async function enrichWithAI(articles: Article[], id: number) {
    if (id !== fetchId.current) return;
    setState((s) => ({ ...s, aiProcessing: true }));

    // Process in chunks of 8
    const CHUNK_SIZE = 8;
    const enriched = [...articles];

    for (let i = 0; i < articles.length; i += CHUNK_SIZE) {
      if (id !== fetchId.current) return;
      const chunk = articles.slice(i, i + CHUNK_SIZE);
      try {
        const results = await processArticlesBatch(chunk);
        results.forEach((result) => {
          const idx = enriched.findIndex((a) => a.id === result.id);
          if (idx !== -1) {
            enriched[idx] = {
              ...enriched[idx],
              digestHeadline: result.digestHeadline,
              shortSummary: result.shortSummary,
              isProcessing: false,
            };
          }
        });
        if (id === fetchId.current) {
          setState((s) => ({ ...s, articles: [...enriched] }));
        }
      } catch {
        // AI enrichment failure is non-fatal — show original headlines
        chunk.forEach((a) => {
          const idx = enriched.findIndex((ea) => ea.id === a.id);
          if (idx !== -1) enriched[idx] = { ...enriched[idx], aiError: true };
        });
      }
    }

    if (id === fetchId.current) {
      setState((s) => ({ ...s, aiProcessing: false }));
      await saveCache(cacheKey(category, localCity), enriched);
    }
  }

  const refresh = useCallback(() => load(true), [load]);

  return { ...state, load, refresh };
}
