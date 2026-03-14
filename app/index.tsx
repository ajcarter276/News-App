import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Text,
  TouchableOpacity,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Header } from '../src/components/Header';
import { CategoryTabs } from '../src/components/CategoryTabs';
import { NewsCard } from '../src/components/NewsCard';
import { LoadingCard, LoadingLeadCard } from '../src/components/LoadingCard';
import { Colors, Typography, Spacing, BorderRadius } from '../src/theme';
import { useNews } from '../src/hooks/useNews';
import { Article, NewsCategory } from '../src/types';

const CITY_KEY = 'user_local_city';

export default function HomeScreen() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<NewsCategory>('top');
  const [localCity, setLocalCity] = useState<string | undefined>();
  const [showCityModal, setShowCityModal] = useState(false);
  const [cityInput, setCityInput] = useState('');

  const { articles, loading, refreshing, error, aiProcessing, load, refresh } =
    useNews(activeCategory, localCity);

  // Load saved city
  useEffect(() => {
    AsyncStorage.getItem(CITY_KEY).then((city) => {
      if (city) setLocalCity(city);
    });
  }, []);

  // Trigger fetch when category or city changes
  useEffect(() => {
    if (activeCategory === 'local' && !localCity) {
      setShowCityModal(true);
      return;
    }
    load();
  }, [activeCategory, localCity]);

  const handleArticlePress = useCallback(
    (article: Article) => {
      router.push({
        pathname: '/article/[id]',
        params: {
          id: article.id,
          articleJson: JSON.stringify(article),
        },
      });
    },
    [router]
  );

  const handleCategoryChange = (cat: NewsCategory) => {
    setActiveCategory(cat);
  };

  const handleSaveCity = async () => {
    if (!cityInput.trim()) {
      Alert.alert('Please enter a city name');
      return;
    }
    const city = cityInput.trim();
    await AsyncStorage.setItem(CITY_KEY, city);
    setLocalCity(city);
    setShowCityModal(false);
    setCityInput('');
  };

  const renderItem = useCallback(
    ({ item, index }: { item: Article; index: number }) => (
      <NewsCard
        article={item}
        onPress={handleArticlePress}
        isLead={index === 0}
      />
    ),
    [handleArticlePress]
  );

  const renderLoading = () => (
    <View>
      <LoadingLeadCard />
      {[1, 2, 3, 4, 5].map((i) => (
        <LoadingCard key={i} />
      ))}
    </View>
  );

  const renderError = () => (
    <View style={styles.errorContainer}>
      <Text style={styles.errorIcon}>⚠</Text>
      <Text style={styles.errorTitle}>Could not load news</Text>
      <Text style={styles.errorSubtext}>{error}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={() => load()}>
        <Text style={styles.retryText}>TRY AGAIN</Text>
      </TouchableOpacity>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.errorContainer}>
      <Text style={styles.errorIcon}>📭</Text>
      <Text style={styles.errorTitle}>No articles found</Text>
      {activeCategory === 'local' && (
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => setShowCityModal(true)}
        >
          <Text style={styles.retryText}>CHANGE CITY</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Masthead */}
      <Header />

      {/* AI Processing indicator */}
      {aiProcessing && (
        <View style={styles.aiBanner}>
          <Text style={styles.aiBannerText}>
            ✦ AI digest generating...
          </Text>
        </View>
      )}

      {/* Category tabs */}
      <CategoryTabs active={activeCategory} onSelect={handleCategoryChange} />

      {/* Content */}
      {loading ? (
        renderLoading()
      ) : error ? (
        renderError()
      ) : (
        <FlatList
          data={articles}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={Colors.accent}
              colors={[Colors.accent]}
            />
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          // Local city change option in footer
          ListFooterComponent={
            activeCategory === 'local' && localCity ? (
              <TouchableOpacity
                style={styles.changeCityButton}
                onPress={() => setShowCityModal(true)}
              >
                <Text style={styles.changeCityText}>
                  📍 LOCAL: {localCity.toUpperCase()} — TAP TO CHANGE
                </Text>
              </TouchableOpacity>
            ) : null
          }
        />
      )}

      {/* City input modal */}
      <Modal
        visible={showCityModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (localCity) setShowCityModal(false);
          else setActiveCategory('top');
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>SET YOUR LOCATION</Text>
            <Text style={styles.modalSubtext}>
              Enter your city to get local news
            </Text>
            <TextInput
              style={styles.cityInput}
              placeholder="e.g. New York, London, Tokyo"
              placeholderTextColor={Colors.textTertiary}
              value={cityInput}
              onChangeText={setCityInput}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSaveCity}
            />
            <TouchableOpacity style={styles.saveButton} onPress={handleSaveCity}>
              <Text style={styles.saveButtonText}>GET LOCAL NEWS</Text>
            </TouchableOpacity>
            {localCity && (
              <TouchableOpacity
                onPress={() => setShowCityModal(false)}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelText}>CANCEL</Text>
              </TouchableOpacity>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // AI banner
  aiBanner: {
    backgroundColor: Colors.surface,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  aiBannerText: {
    ...Typography.labelSmall,
    color: Colors.textTertiary,
    letterSpacing: 0.8,
  },

  // List
  listContent: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },

  // Error states
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxxl,
    gap: Spacing.md,
  },
  errorIcon: {
    fontSize: 40,
    marginBottom: Spacing.sm,
  },
  errorTitle: {
    ...Typography.headlineSmall,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  errorSubtext: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: Spacing.lg,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.accent,
    borderRadius: BorderRadius.sm,
  },
  retryText: {
    ...Typography.labelLarge,
    color: Colors.accent,
    letterSpacing: 2,
  },

  // Local city footer
  changeCityButton: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  changeCityText: {
    ...Typography.labelSmall,
    color: Colors.textTertiary,
    letterSpacing: 0.8,
  },

  // City modal
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.xxl,
    gap: Spacing.lg,
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  modalTitle: {
    ...Typography.labelLarge,
    color: Colors.textPrimary,
    letterSpacing: 3,
    textAlign: 'center',
  },
  modalSubtext: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  cityInput: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  saveButton: {
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  saveButtonText: {
    ...Typography.labelLarge,
    color: Colors.white,
    letterSpacing: 2,
  },
  cancelButton: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  cancelText: {
    ...Typography.labelMedium,
    color: Colors.textTertiary,
    letterSpacing: 1.5,
  },
});
