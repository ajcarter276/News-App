import Constants from 'expo-constants';
import { Article, ArticleDetail, AIBatchResult, RelatedSource } from '../types';

const ANTHROPIC_API_KEY =
  Constants.expoConfig?.extra?.anthropicApiKey ||
  process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY ||
  '';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-opus-4-6';

async function callClaude(prompt: string, maxTokens = 2048): Promise<string> {
  if (!ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY not configured');
  }

  const response = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Claude API error ${response.status}: ${error}`);
  }

  const data = await response.json();
  const textBlock = data.content?.find((b: { type: string }) => b.type === 'text');
  return textBlock?.text ?? '';
}

function safeParseJSON<T>(text: string, fallback: T): T {
  try {
    // Extract JSON from the response (Claude might add surrounding text)
    const jsonMatch = text.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
    if (!jsonMatch) return fallback;
    return JSON.parse(jsonMatch[0]) as T;
  } catch {
    return fallback;
  }
}

// ─── Batch headline + summary processing ─────────────────────────────────────

export async function processArticlesBatch(
  articles: Article[]
): Promise<AIBatchResult[]> {
  const input = articles.map((a) => ({
    id: a.id,
    title: a.title,
    description: a.description,
    source: a.source.name,
  }));

  const prompt = `You are a news editor for a daily digest. Transform these articles for readers who want the raw truth quickly.

For each article:
1. digestHeadline: Rewrite the headline to be punchy, direct, and impactful — state exactly what happened in plain language. Reveal the most surprising or consequential aspect. Max 15 words. No hedging, no passive voice.
2. shortSummary: Exactly 2–3 sentences using the Inverted Pyramid. Sentence 1 = the single most critical fact. Sentence 2 = key context or significance. Sentence 3 (optional) = what happens next or what it means.

Return ONLY a valid JSON array with no extra text:
[{"id":"...","digestHeadline":"...","shortSummary":"..."}]

Articles:
${JSON.stringify(input)}`;

  const raw = await callClaude(prompt, 2000);
  return safeParseJSON<AIBatchResult[]>(raw, []);
}

// ─── Full article detail analysis ────────────────────────────────────────────

export async function generateArticleDetail(
  article: Article,
  relatedSources?: RelatedSource[]
): Promise<ArticleDetail> {
  const sourcesText =
    relatedSources && relatedSources.length > 1
      ? `\n\nOther sources covering this story:\n${relatedSources
          .map((s) => `- ${s.sourceName}: "${s.title}"`)
          .join('\n')}`
      : '';

  const prompt = `Analyze this news article and produce a comprehensive digest using the Communication Pyramid framework.

Article:
Title: ${article.title}
Source: ${article.source.name}
Published: ${article.publishedAt}
Content: ${article.description}${sourcesText}

Return ONLY valid JSON with this exact structure (no other text):
{
  "impactStatement": "Single most important thing to know — one powerful sentence",
  "keyFacts": ["Fact 1", "Fact 2", "Fact 3", "Fact 4"],
  "context": "Why this matters and what led to this situation (2–3 sentences)",
  "implications": "What this means going forward (1–2 sentences)",
  "background": "Relevant history or context the reader needs (1–2 sentences, omit if not applicable)",
  "perspectiveNote": "One sentence noting any significant angle, framing, or perspective in the reporting"${
    relatedSources && relatedSources.length > 1
      ? `,
  "sourceAnalysis": [
    {"sourceName": "...", "headline": "...", "angle": "How this source frames the story differently (1 sentence)"}
  ]`
      : ''
  }
}`;

  const raw = await callClaude(prompt, 1500);
  const parsed = safeParseJSON<Partial<ArticleDetail>>(raw, {});

  return {
    impactStatement:
      parsed.impactStatement ?? `${article.title} — reported by ${article.source.name}.`,
    keyFacts: parsed.keyFacts ?? [article.description],
    context: parsed.context ?? 'No additional context available.',
    implications: parsed.implications ?? 'Implications are unclear at this time.',
    background: parsed.background,
    perspectiveNote: parsed.perspectiveNote,
    sourceAnalysis: parsed.sourceAnalysis,
  };
}

export function isAIConfigured(): boolean {
  return Boolean(ANTHROPIC_API_KEY);
}
