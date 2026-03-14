export interface Source {
  name: string;
  url?: string;
}

export interface RelatedSource {
  title: string;
  url: string;
  sourceName: string;
}

export interface Article {
  id: string;
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  source: Source;
  imageUrl?: string;
  relatedSources?: RelatedSource[];
  category?: NewsCategory;

  // AI-enriched fields (populated asynchronously)
  digestHeadline?: string;
  shortSummary?: string;
  isProcessing?: boolean;
  aiError?: boolean;
}

export interface ArticleDetail {
  impactStatement: string;
  keyFacts: string[];
  context: string;
  implications: string;
  background?: string;
  perspectiveNote?: string;
  sourceAnalysis?: SourceAnalysis[];
}

export interface SourceAnalysis {
  sourceName: string;
  headline: string;
  angle: string;
}

export interface AIBatchResult {
  id: string;
  digestHeadline: string;
  shortSummary: string;
}

export type NewsCategory = 'top' | 'national' | 'world' | 'local';

export interface CategoryConfig {
  id: NewsCategory;
  label: string;
  rssUrl: string;
  icon: string;
}

export interface UserPreferences {
  localCity: string;
  localCountry: string;
}
