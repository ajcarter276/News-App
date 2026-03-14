import { Article, NewsCategory, RelatedSource } from '../types';

// Google News RSS – works from mobile, no API key required
const GOOGLE_NEWS_BASE = 'https://news.google.com/rss';

const RSS_URLS: Record<NewsCategory, string> = {
  top: `${GOOGLE_NEWS_BASE}?hl=en-US&gl=US&ceid=US:en`,
  national: `${GOOGLE_NEWS_BASE}/headlines/section/topic/NATION?hl=en-US&gl=US&ceid=US:en`,
  world: `${GOOGLE_NEWS_BASE}/headlines/section/topic/WORLD?hl=en-US&gl=US&ceid=US:en`,
  local: `${GOOGLE_NEWS_BASE}?hl=en-US&gl=US&ceid=US:en`, // overridden per city
};

function getLocalRssUrl(city: string): string {
  const encoded = encodeURIComponent(city);
  return `${GOOGLE_NEWS_BASE}/headlines/section/geo/${encoded}?hl=en-US&gl=US&ceid=US:en`;
}

// ─── XML helpers ─────────────────────────────────────────────────────────────

function extractCDATA(tag: string, xml: string): string {
  const cdataMatch = xml.match(
    new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`)
  );
  if (cdataMatch) return cdataMatch[1];
  const plainMatch = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return plainMatch ? plainMatch[1] : '';
}

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#\d+;/g, (match) => {
      const code = parseInt(match.replace(/&#(\d+);/, '$1'));
      return String.fromCharCode(code);
    });
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function cleanTitle(raw: string): { title: string; sourceName: string } {
  // Google News appends " - Source Name" to article titles
  const decoded = decodeEntities(raw.trim());
  const lastDash = decoded.lastIndexOf(' - ');
  if (lastDash === -1) return { title: decoded, sourceName: 'Unknown' };
  return {
    title: decoded.slice(0, lastDash).trim(),
    sourceName: decoded.slice(lastDash + 3).trim(),
  };
}

function parseRelatedSources(descriptionHtml: string): RelatedSource[] {
  // Google News description contains <ol><li><a href="...">Title</a> Source</li></ol>
  const results: RelatedSource[] = [];
  const liMatches = descriptionHtml.match(/<li>([\s\S]*?)<\/li>/g) || [];

  liMatches.forEach((li) => {
    const hrefMatch = li.match(/href="([^"]+)"/);
    const linkTextMatch = li.match(/<a[^>]*>([^<]+)<\/a>/);
    const sourceMatch = li.match(/<font[^>]*>([^<]+)<\/font>/);

    if (hrefMatch && linkTextMatch) {
      results.push({
        title: decodeEntities(linkTextMatch[1].trim()),
        url: hrefMatch[1],
        sourceName: sourceMatch ? decodeEntities(sourceMatch[1].trim()) : 'Unknown',
      });
    }
  });

  return results;
}

function timeAgo(pubDate: string): string {
  const now = Date.now();
  const then = new Date(pubDate).getTime();
  if (isNaN(then)) return pubDate;
  const diff = now - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

// ─── Parse a single RSS <item> ────────────────────────────────────────────────

function parseItem(
  itemXml: string,
  index: number,
  category: NewsCategory
): Article | null {
  const rawTitle = extractCDATA('title', itemXml);
  if (!rawTitle) return null;

  const { title, sourceName } = cleanTitle(rawTitle);
  const link = extractCDATA('link', itemXml) || itemXml.match(/<link>([^<]+)<\/link>/)?.[1] || '';
  const pubDate = extractCDATA('pubDate', itemXml) || itemXml.match(/<pubDate>([^<]+)<\/pubDate>/)?.[1] || '';
  const descriptionHtml = extractCDATA('description', itemXml);
  const sourceNameFromTag = itemXml.match(/<source[^>]*>([^<]+)<\/source>/)?.[1];
  const sourceUrl = itemXml.match(/<source url="([^"]+)"/)?.[1];

  // Extract a plain-text description from the description HTML
  const plainDescription = stripHtml(descriptionHtml).slice(0, 300);

  // Build related sources from description <ol> list
  const relatedSources = parseRelatedSources(descriptionHtml).slice(0, 4);

  const id = `${category}-${index}-${Date.now()}`;

  return {
    id,
    title,
    description: plainDescription || `${title}. Read more at ${sourceName}.`,
    url: link,
    publishedAt: timeAgo(pubDate),
    source: {
      name: sourceNameFromTag || sourceName,
      url: sourceUrl,
    },
    relatedSources: relatedSources.length > 1 ? relatedSources : undefined,
    category,
    isProcessing: false,
  };
}

// ─── Public fetch function ────────────────────────────────────────────────────

export async function fetchNews(
  category: NewsCategory,
  localCity?: string
): Promise<Article[]> {
  const url =
    category === 'local' && localCity
      ? getLocalRssUrl(localCity)
      : RSS_URLS[category];

  const response = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 NewsDigestApp/1.0' },
  });

  if (!response.ok) {
    throw new Error(`RSS fetch failed: ${response.status}`);
  }

  const xml = await response.text();
  const itemMatches = xml.match(/<item>([\s\S]*?)<\/item>/g) || [];

  const articles: Article[] = [];
  itemMatches.forEach((item, i) => {
    const parsed = parseItem(item, i, category);
    if (parsed) articles.push(parsed);
  });

  return articles.slice(0, 20);
}

// ─── Search for related articles ─────────────────────────────────────────────

export async function searchRelatedNews(query: string): Promise<Article[]> {
  const encoded = encodeURIComponent(query);
  const url = `${GOOGLE_NEWS_BASE}/search?q=${encoded}&hl=en-US&gl=US&ceid=US:en`;

  try {
    const response = await fetch(url);
    if (!response.ok) return [];
    const xml = await response.text();
    const itemMatches = xml.match(/<item>([\s\S]*?)<\/item>/g) || [];
    const articles: Article[] = [];
    itemMatches.slice(0, 5).forEach((item, i) => {
      const parsed = parseItem(item, i, 'top');
      if (parsed) articles.push(parsed);
    });
    return articles;
  } catch {
    return [];
  }
}
