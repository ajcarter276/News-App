import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing } from '../theme';

interface HeaderProps {
  showDate?: boolean;
}

function getFormattedDate(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function Header({ showDate = true }: HeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.accentLine} />
      <Text style={styles.masthead}>THE DIGEST</Text>
      {showDate && (
        <Text style={styles.date}>{getFormattedDate()}</Text>
      )}
      <View style={styles.bottomBorder} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    alignItems: 'center',
  },
  accentLine: {
    height: 3,
    width: 40,
    backgroundColor: Colors.accent,
    marginBottom: Spacing.sm,
  },
  masthead: {
    ...Typography.masthead,
    color: Colors.textPrimary,
    textAlign: 'center',
    letterSpacing: 6,
  },
  date: {
    ...Typography.labelSmall,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.xs,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  bottomBorder: {
    height: 1,
    width: '100%',
    backgroundColor: Colors.border,
    marginTop: Spacing.sm,
  },
});
