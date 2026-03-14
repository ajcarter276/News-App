import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { Colors, Spacing, BorderRadius } from '../theme';

function Shimmer({ width, height, style }: { width: number | string; height: number; style?: object }) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        { width, height, backgroundColor: Colors.loading, borderRadius: BorderRadius.sm, opacity },
        style,
      ]}
    />
  );
}

export function LoadingCard() {
  return (
    <View style={styles.card}>
      <View style={styles.metaRow}>
        <Shimmer width={8} height={8} style={{ borderRadius: 4 }} />
        <Shimmer width={80} height={10} />
        <Shimmer width={40} height={10} />
      </View>
      <Shimmer width="90%" height={20} style={{ marginBottom: 6 }} />
      <Shimmer width="70%" height={20} style={{ marginBottom: 12 }} />
      <Shimmer width="100%" height={13} style={{ marginBottom: 6 }} />
      <Shimmer width="85%" height={13} />
      <View style={styles.divider} />
    </View>
  );
}

export function LoadingLeadCard() {
  return (
    <View style={styles.leadCard}>
      <View style={styles.leadInner}>
        <View style={styles.metaRow}>
          <Shimmer width={8} height={8} style={{ borderRadius: 4 }} />
          <Shimmer width={100} height={10} />
        </View>
        <Shimmer width="95%" height={28} style={{ marginBottom: 8 }} />
        <Shimmer width="80%" height={28} style={{ marginBottom: 16 }} />
        <Shimmer width="100%" height={14} style={{ marginBottom: 6 }} />
        <Shimmer width="100%" height={14} style={{ marginBottom: 6 }} />
        <Shimmer width="60%" height={14} style={{ marginBottom: 20 }} />
        <Shimmer width={120} height={12} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.background,
    gap: Spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.separator,
    marginTop: Spacing.md,
  },
  leadCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    backgroundColor: Colors.card,
  },
  leadInner: {
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
});
