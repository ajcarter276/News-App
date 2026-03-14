import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { SourceAnalysis, RelatedSource } from '../types';

interface SourceComparisonProps {
  relatedSources?: RelatedSource[];
  sourceAnalysis?: SourceAnalysis[];
}

export function SourceComparison({
  relatedSources,
  sourceAnalysis,
}: SourceComparisonProps) {
  if (
    (!relatedSources || relatedSources.length < 2) &&
    (!sourceAnalysis || sourceAnalysis.length === 0)
  ) {
    return null;
  }

  const openUrl = async (url: string) => {
    await WebBrowser.openBrowserAsync(url);
  };

  return (
    <View style={styles.container}>
      {/* Section header */}
      <View style={styles.sectionHeader}>
        <View style={styles.accentLine} />
        <Text style={styles.sectionLabel}>OTHER PERSPECTIVES</Text>
        <View style={styles.accentLine} />
      </View>

      <Text style={styles.intro}>
        How different outlets are covering this story:
      </Text>

      {/* AI source analysis (if available) */}
      {sourceAnalysis && sourceAnalysis.length > 0 && (
        <View style={styles.analysisContainer}>
          {sourceAnalysis.map((source, i) => (
            <View key={i} style={styles.analysisCard}>
              <View style={styles.sourceNameRow}>
                <View style={styles.sourceDot} />
                <Text style={styles.analysisSourceName}>
                  {source.sourceName.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.analysisHeadline}>{source.headline}</Text>
              <Text style={styles.analysisAngle}>{source.angle}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Related links from Google News */}
      {relatedSources && relatedSources.length > 0 && (
        <View style={styles.linksContainer}>
          <Text style={styles.linksLabel}>READ FROM OTHER SOURCES</Text>
          {relatedSources.map((source, i) => (
            <TouchableOpacity
              key={i}
              style={styles.linkRow}
              onPress={() => openUrl(source.url)}
              activeOpacity={0.7}
            >
              <View style={styles.linkContent}>
                <Text style={styles.linkSource}>
                  {source.sourceName.toUpperCase()}
                </Text>
                <Text style={styles.linkTitle} numberOfLines={2}>
                  {source.title}
                </Text>
              </View>
              <Text style={styles.linkArrow}>→</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: Spacing.xxl,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
    marginTop: Spacing.lg,
  },
  accentLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  sectionLabel: {
    ...Typography.labelLarge,
    color: Colors.textSecondary,
    letterSpacing: 2.5,
  },

  intro: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    fontStyle: 'italic',
  },

  // AI analysis cards
  analysisContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  analysisCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sourceNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sourceDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.textSecondary,
  },
  analysisSourceName: {
    ...Typography.labelMedium,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
  },
  analysisHeadline: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
    fontFamily: 'PlayfairDisplay_400Regular',
    lineHeight: 22,
  },
  analysisAngle: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    fontStyle: 'italic',
    lineHeight: 18,
  },

  // Related links
  linksContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  linksLabel: {
    ...Typography.labelSmall,
    color: Colors.textTertiary,
    letterSpacing: 1.5,
    marginBottom: Spacing.sm,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.separator,
  },
  linkContent: {
    flex: 1,
    gap: Spacing.xs,
  },
  linkSource: {
    ...Typography.labelSmall,
    color: Colors.textTertiary,
    letterSpacing: 1,
  },
  linkTitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  linkArrow: {
    ...Typography.bodyMedium,
    color: Colors.textTertiary,
  },
});
