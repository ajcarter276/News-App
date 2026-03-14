import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Colors, Typography, Spacing, CategoryColors } from '../theme';
import { NewsCategory } from '../types';

const TABS: Array<{ id: NewsCategory; label: string }> = [
  { id: 'top', label: 'TOP STORIES' },
  { id: 'national', label: 'NATIONAL' },
  { id: 'world', label: 'WORLD' },
  { id: 'local', label: 'LOCAL' },
];

interface CategoryTabsProps {
  active: NewsCategory;
  onSelect: (cat: NewsCategory) => void;
}

export function CategoryTabs({ active, onSelect }: CategoryTabsProps) {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {TABS.map((tab) => {
          const isActive = tab.id === active;
          const color = CategoryColors[tab.id] ?? Colors.accent;
          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => onSelect(tab.id)}
              style={styles.tab}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.label,
                  isActive && { color: color },
                ]}
              >
                {tab.label}
              </Text>
              {isActive && (
                <View style={[styles.underline, { backgroundColor: color }]} />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      <View style={styles.bottomBorder} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: Colors.background,
  },
  container: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xl,
  },
  tab: {
    paddingVertical: Spacing.md,
    alignItems: 'center',
    position: 'relative',
  },
  label: {
    ...Typography.labelLarge,
    color: Colors.textTertiary,
    letterSpacing: 1.5,
  },
  underline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    borderRadius: 1,
  },
  bottomBorder: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg,
  },
});
