import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, BorderRadius, CategoryColors } from '../../src/theme';
import { PyramidView } from '../../src/components/PyramidView';
import { SourceComparison } from '../../src/components/SourceComparison';
import { useArticleDetail } from '../../src/hooks/useArticleDetail';
import { Article } from '../../src/types';

export default function ArticleScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; articleJson: string }>();

  const article = useMemo<Article | null>(() => {
    try {
      return params.articleJson ? JSON.parse(params.articleJson) : null;
    } catch {
      return null;
    }
  }, [params.articleJson]);

  const { detail, loading, error } = useArticleDetail(article);

  if (!article) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>← BACK</Text>
        </TouchableOpacity>
        <View style={styles.errorCenter}>
          <Text style={styles.errorText}>Article not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const accentColor = CategoryColors[article.category ?? 'top'] ?? Colors.accent;
  const displayHeadline = article.digestHeadline ?? article.title;

  const handleShare = async () => {
    try {
      await Share.share({
        title: displayHeadline,
        message: `${displayHeadline}\n\n${article.shortSummary ?? article.description}\n\nRead more: ${article.url}`,
        url: article.url,
      });
    } catch {
      // Share cancelled or failed
    }
  };

  const handleOpenOriginal = async () => {
    await WebBrowser.openBrowserAsync(article.url);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Navigation bar */}
      <View style={styles.navbar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.navButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.backText}>← BACK</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleShare}
          style={styles.navButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.navAction}>SHARE ↑</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero section */}
        <View style={styles.hero}>
          <LinearGradient
            colors={[Colors.card, Colors.background]}
            style={StyleSheet.absoluteFill}
          />
          {/* Accent strip */}
          <View style={[styles.accentStrip, { backgroundColor: accentColor }]} />

          <View style={styles.heroContent}>
            {/* Source + time */}
            <View style={styles.metaRow}>
              <View style={[styles.sourceDot, { backgroundColor: accentColor }]} />
              <Text style={[styles.sourceLabel, { color: accentColor }]}>
                {article.source.name.toUpperCase()}
              </Text>
              <Text style={styles.metaSeparator}>·</Text>
              <Text style={styles.timeLabel}>{article.publishedAt}</Text>
              {article.relatedSources && article.relatedSources.length > 1 && (
                <>
                  <Text style={styles.metaSeparator}>·</Text>
                  <Text style={[styles.sourcesLabel, { color: accentColor }]}>
                    {article.relatedSources.length} sources
                  </Text>
                </>
              )}
            </View>

            {/* Main headline */}
            <Text style={styles.headline}>{displayHeadline}</Text>

            {/* Short summary (if available) */}
            {article.shortSummary && (
              <Text style={styles.shortSummary}>{article.shortSummary}</Text>
            )}
          </View>
        </View>

        {/* Divider */}
        <View style={styles.sectionDivider}>
          <View style={styles.dividerLine} />
        </View>

        {/* AI Pyramid Analysis */}
        <PyramidView detail={detail} loading={loading} error={error} />

        {/* Source Comparison */}
        <SourceComparison
          relatedSources={article.relatedSources}
          sourceAnalysis={detail?.sourceAnalysis}
        />

        {/* Read original article CTA */}
        <View style={styles.ctaContainer}>
          <View style={styles.ctaDivider} />
          <TouchableOpacity
            style={[styles.ctaButton, { borderColor: accentColor }]}
            onPress={handleOpenOriginal}
            activeOpacity={0.8}
          >
            <Text style={[styles.ctaText, { color: accentColor }]}>
              READ ORIGINAL ARTICLE
            </Text>
            <Text style={[styles.ctaSource, { color: accentColor }]}>
              {article.source.name} →
            </Text>
          </TouchableOpacity>
          <Text style={styles.ctaDisclaimer}>
            Opens in browser · Content from {article.source.name}
          </Text>
        </View>

        {/* Bottom spacing */}
        <View style={{ height: Spacing.xxxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Navigation
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.separator,
    backgroundColor: Colors.background,
  },
  navButton: {
    paddingVertical: Spacing.sm,
  },
  backText: {
    ...Typography.labelLarge,
    color: Colors.textSecondary,
    letterSpacing: 1,
  },
  navAction: {
    ...Typography.labelLarge,
    color: Colors.textSecondary,
    letterSpacing: 1,
  },

  // Scroll
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xxl,
  },

  // Hero
  hero: {
    overflow: 'hidden',
  },
  accentStrip: {
    height: 3,
  },
  heroContent: {
    padding: Spacing.xl,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  sourceDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  sourceLabel: {
    ...Typography.labelLarge,
    letterSpacing: 1.5,
  },
  metaSeparator: {
    ...Typography.labelMedium,
    color: Colors.textTertiary,
  },
  timeLabel: {
    ...Typography.labelMedium,
    color: Colors.textTertiary,
  },
  sourcesLabel: {
    ...Typography.labelMedium,
    letterSpacing: 0.5,
  },
  headline: {
    ...Typography.headlineLarge,
    color: Colors.textPrimary,
    lineHeight: 36,
  },
  shortSummary: {
    ...Typography.bodyLarge,
    color: Colors.textSecondary,
    lineHeight: 26,
    fontStyle: 'italic',
  },

  // Divider
  sectionDivider: {
    paddingHorizontal: Spacing.lg,
    marginVertical: Spacing.lg,
  },
  dividerLine: {
    height: 1,
    backgroundColor: Colors.border,
  },

  // CTA
  ctaContainer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.lg,
    alignItems: 'center',
  },
  ctaDivider: {
    width: 40,
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  ctaButton: {
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.xs,
    width: '100%',
  },
  ctaText: {
    ...Typography.labelLarge,
    letterSpacing: 2,
  },
  ctaSource: {
    ...Typography.labelSmall,
    letterSpacing: 0.5,
    opacity: 0.7,
  },
  ctaDisclaimer: {
    ...Typography.labelSmall,
    color: Colors.textTertiary,
    textAlign: 'center',
    letterSpacing: 0.3,
  },

  // Error states
  errorCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
  },
});
