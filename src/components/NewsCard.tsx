import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, BorderRadius, CategoryColors } from '../theme';
import { Article, NewsCategory } from '../types';

interface NewsCardProps {
  article: Article;
  onPress: (article: Article) => void;
  isLead?: boolean;
}

const CATEGORY_ICONS: Record<NewsCategory, string> = {
  top: '🔴',
  national: '🇺🇸',
  world: '🌍',
  local: '📍',
};

export function NewsCard({ article, onPress, isLead = false }: NewsCardProps) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (article.isProcessing) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(shimmer, { toValue: 1, duration: 900, useNativeDriver: true }),
          Animated.timing(shimmer, { toValue: 0, duration: 900, useNativeDriver: true }),
        ])
      ).start();
    } else {
      shimmer.stopAnimation();
      shimmer.setValue(1);
    }
  }, [article.isProcessing]);

  const opacity = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  });

  const headline = article.digestHeadline ?? article.title;
  const summary = article.shortSummary;
  const accentColor = CategoryColors[article.category ?? 'top'] ?? Colors.accent;

  if (isLead) {
    return <LeadCard article={article} onPress={onPress} headline={headline} summary={summary} accentColor={accentColor} opacity={opacity} />;
  }

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onPress(article)}
      style={styles.card}
    >
      {/* Source + time row */}
      <View style={styles.metaRow}>
        <View style={[styles.sourceDot, { backgroundColor: accentColor }]} />
        <Text style={styles.sourceName}>{article.source.name}</Text>
        <Text style={styles.separator}>·</Text>
        <Text style={styles.time}>{article.publishedAt}</Text>
        {article.relatedSources && article.relatedSources.length > 1 && (
          <>
            <Text style={styles.separator}>·</Text>
            <Text style={[styles.sourceBadge, { color: accentColor }]}>
              {article.relatedSources.length} sources
            </Text>
          </>
        )}
      </View>

      {/* Headline */}
      <Animated.Text style={[styles.headline, { opacity }]}>
        {headline}
      </Animated.Text>

      {/* Summary (only if AI has processed) */}
      {summary ? (
        <Text style={styles.summary} numberOfLines={3}>
          {summary}
        </Text>
      ) : !article.isProcessing && (
        <Text style={styles.summary} numberOfLines={2}>
          {article.description}
        </Text>
      )}

      {/* Divider */}
      <View style={styles.divider} />
    </TouchableOpacity>
  );
}

// ─── Lead card (first/featured story) ────────────────────────────────────────

interface LeadProps {
  article: Article;
  onPress: (a: Article) => void;
  headline: string;
  summary?: string;
  accentColor: string;
  opacity: Animated.AnimatedInterpolation<string | number>;
}

function LeadCard({ article, onPress, headline, summary, accentColor, opacity }: LeadProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onPress(article)}
      style={styles.leadCard}
    >
      {/* Background gradient */}
      <LinearGradient
        colors={['#1A1A1A', '#0A0A0A']}
        style={StyleSheet.absoluteFill}
      />

      {/* Accent top strip */}
      <View style={[styles.leadAccentStrip, { backgroundColor: accentColor }]} />

      <View style={styles.leadContent}>
        {/* Category label */}
        <View style={styles.metaRow}>
          <View style={[styles.sourceDot, { backgroundColor: accentColor }]} />
          <Text style={[styles.sourceName, { color: accentColor }]}>
            {article.source.name.toUpperCase()}
          </Text>
          <Text style={styles.separator}>·</Text>
          <Text style={styles.time}>{article.publishedAt}</Text>
        </View>

        <Animated.Text style={[styles.leadHeadline, { opacity }]}>
          {headline}
        </Animated.Text>

        {summary && (
          <Text style={styles.leadSummary} numberOfLines={3}>
            {summary}
          </Text>
        )}

        {/* Read more prompt */}
        <View style={styles.readMore}>
          <Text style={[styles.readMoreText, { color: accentColor }]}>
            READ FULL DIGEST →
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // Standard card
  card: {
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  sourceDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sourceName: {
    ...Typography.labelMedium,
    color: Colors.textSecondary,
    letterSpacing: 0.8,
  },
  separator: {
    ...Typography.labelMedium,
    color: Colors.textTertiary,
  },
  time: {
    ...Typography.labelMedium,
    color: Colors.textTertiary,
  },
  sourceBadge: {
    ...Typography.labelMedium,
    letterSpacing: 0.5,
  },
  headline: {
    ...Typography.digestHeadline,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  summary: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.separator,
    marginTop: Spacing.lg,
    marginHorizontal: -Spacing.lg,
  },

  // Lead card
  leadCard: {
    overflow: 'hidden',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  leadAccentStrip: {
    height: 3,
    width: '100%',
  },
  leadContent: {
    padding: Spacing.xl,
  },
  leadHeadline: {
    ...Typography.headlineLarge,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  leadSummary: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  readMore: {
    marginTop: Spacing.xs,
  },
  readMoreText: {
    ...Typography.labelLarge,
    letterSpacing: 1.5,
  },
});
