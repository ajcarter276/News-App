import { useState, useEffect } from 'react';
import { Article, ArticleDetail } from '../types';
import { generateArticleDetail, isAIConfigured } from '../services/aiService';

interface DetailState {
  detail: ArticleDetail | null;
  loading: boolean;
  error: string | null;
}

export function useArticleDetail(article: Article | null) {
  const [state, setState] = useState<DetailState>({
    detail: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (!article) return;
    if (!isAIConfigured()) {
      // Fallback: build a basic detail from article data
      setState({
        loading: false,
        error: null,
        detail: {
          impactStatement: article.title,
          keyFacts: [article.description],
          context: `Reported by ${article.source.name}.`,
          implications: 'No AI analysis available — configure ANTHROPIC_API_KEY for full digest.',
        },
      });
      return;
    }

    setState({ detail: null, loading: true, error: null });

    generateArticleDetail(article, article.relatedSources)
      .then((detail) => setState({ detail, loading: false, error: null }))
      .catch((err) =>
        setState({
          detail: null,
          loading: false,
          error: err instanceof Error ? err.message : 'Analysis failed',
        })
      );
  }, [article?.id]);

  return state;
}
