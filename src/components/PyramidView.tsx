import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { ArticleDetail } from '../types';

interface PyramidViewProps {
  detail: ArticleDetail | null;
  loading: boolean;
  error: string | null;
}

export function PyramidView({ detail, loading, error }: PyramidViewProps) {
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={Colors.accent} size="small" />
        <Text style={styles.loadingText}>Generating digest analysis...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>⚠ Analysis unavailable</Text>
        <Text style={styles.errorSubtext}>{error}</Text>
      </View>
    );
  }

  if (!detail) return null;

  return (
    <View style={styles.container}>
      {/* Section header */}
      <SectionHeader label="THE DIGEST" />

      {/* Impact Statement */}
      <View style={styles.impactBlock}>
        <View style={styles.impactAccent} />
        <View style={styles.impactContent}>
          <Text style={styles.impactLabel}>IMPACT</Text>
          <Text style={styles.impactText}>{detail.impactStatement}</Text>
        </View>
      </View>

      {/* Key Facts */}
      {detail.keyFacts.length > 0 && (
        <PyramidBlock label="KEY FACTS">
          <View style={styles.factsContainer}>
            {detail.keyFacts.map((fact, i) => (
              <View key={i} style={styles.factRow}>
                <View style={styles.factBullet} />
                <Text style={styles.factText}>{fact}</Text>
              </View>
            ))}
          </View>
        </PyramidBlock>
      )}

      {/* Context */}
      <PyramidBlock label="CONTEXT">
        <Text style={styles.bodyText}>{detail.context}</Text>
      </PyramidBlock>

      {/* Implications */}
      <PyramidBlock label="IMPLICATIONS">
        <Text style={styles.bodyText}>{detail.implications}</Text>
      </PyramidBlock>

      {/* Background (optional) */}
      {detail.background && (
        <PyramidBlock label="BACKGROUND">
          <Text style={styles.bodyText}>{detail.background}</Text>
        </PyramidBlock>
      )}

      {/* Perspective note */}
      {detail.perspectiveNote && (
        <View style={styles.perspectiveBlock}>
          <Text style={styles.perspectiveLabel}>📰 EDITORIAL NOTE</Text>
          <Text style={styles.perspectiveText}>{detail.perspectiveNote}</Text>
        </View>
      )}
    </View>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function SectionHeader({ label }: { label: string }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionAccentLine} />
      <Text style={styles.sectionLabel}>{label}</Text>
      <View style={styles.sectionAccentLine} />
    </View>
  );
}

function PyramidBlock({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.block}>
      <Text style={styles.blockLabel}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.lg,
  },

  // Loading / error
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.md,
  },
  loadingText: {
    ...Typography.labelMedium,
    color: Colors.textTertiary,
    letterSpacing: 0.8,
  },
  errorContainer: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  errorText: {
    ...Typography.labelLarge,
    color: Colors.error,
    letterSpacing: 0.8,
  },
  errorSubtext: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    textAlign: 'center',
  },

  // Section header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionAccentLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  sectionLabel: {
    ...Typography.labelLarge,
    color: Colors.accent,
    letterSpacing: 3,
  },

  // Impact block (top of pyramid — most critical)
  impactBlock: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  impactAccent: {
    width: 4,
    backgroundColor: Colors.accent,
  },
  impactContent: {
    flex: 1,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  impactLabel: {
    ...Typography.labelMedium,
    color: Colors.accent,
    letterSpacing: 2,
  },
  impactText: {
    ...Typography.headlineSmall,
    color: Colors.textPrimary,
    fontFamily: 'PlayfairDisplay_700Bold',
  },

  // Standard pyramid block
  block: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  blockLabel: {
    ...Typography.labelMedium,
    color: Colors.textTertiary,
    letterSpacing: 2,
    marginBottom: Spacing.xs,
  },
  bodyText: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
    lineHeight: 24,
  },

  // Key facts
  factsContainer: {
    gap: Spacing.sm,
  },
  factRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  factBullet: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: Colors.accent,
    marginTop: 8,
  },
  factText: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 22,
  },

  // Perspective note
  perspectiveBlock: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
    gap: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.textTertiary,
  },
  perspectiveLabel: {
    ...Typography.labelMedium,
    color: Colors.textTertiary,
    letterSpacing: 1.5,
  },
  perspectiveText: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    lineHeight: 20,
    fontStyle: 'italic',
  },
});
