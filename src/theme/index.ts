export const Colors = {
  // Core backgrounds
  background: '#0A0A0A',
  surface: '#141414',
  card: '#1C1C1C',
  cardElevated: '#242424',

  // Brand
  accent: '#D0021B',       // News red
  accentLight: '#FF1A33',
  accentMuted: '#8B0012',

  // Text hierarchy
  textPrimary: '#F5F5F0',
  textSecondary: '#A8A8A0',
  textTertiary: '#666660',
  textInverse: '#0A0A0A',

  // UI elements
  border: '#2A2A2A',
  separator: '#1E1E1E',
  overlay: 'rgba(0,0,0,0.7)',

  // Category colors
  breaking: '#D0021B',
  national: '#1A5EAB',
  world: '#0E7A4E',
  local: '#8B5E00',

  // Status
  loading: '#2A2A2A',
  error: '#D0021B',
  success: '#0E7A4E',

  // Transparent
  transparent: 'transparent',
  white: '#FFFFFF',
  black: '#000000',
};

export const Typography = {
  // Display – massive feature headlines
  displayBold: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.5,
  },

  // Section/main headlines
  headlineLarge: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.3,
  },

  headlineMedium: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.2,
  },

  headlineSmall: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.1,
  },

  // Card digest headline
  digestHeadline: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.2,
  },

  // Body copy
  bodyLarge: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 25,
    letterSpacing: 0,
  },

  bodyMedium: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 22,
    letterSpacing: 0,
  },

  bodySmall: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 20,
    letterSpacing: 0,
  },

  // UI labels
  labelLarge: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1.2,
  },

  labelMedium: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.0,
  },

  labelSmall: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.5,
  },

  // Masthead
  masthead: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: 2,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const Shadow = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
};

export const CategoryColors: Record<string, string> = {
  top: Colors.breaking,
  national: Colors.national,
  world: Colors.world,
  local: Colors.local,
};
