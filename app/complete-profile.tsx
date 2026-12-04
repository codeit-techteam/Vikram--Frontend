import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';

import { YellowBackHeader } from '@components/BackHeader';
import { updateProfile } from '@services/customer.api';
import { useAuthStore } from '@store/useAuthStore';
import { useLanguageStore, useTranslation, type AppLanguage } from '@store/languageStore';
import type { ApiError } from '@/types';

const GOLD = '#FEB623';
const CREAM = '#FFF4D1';
const DARK = '#1A1A1A';
const WARM_BORDER = '#D4C89A';
const WARM_SHADOW = '#C8900A';

const inputStyle = {
  borderWidth: 1.5,
  borderRadius: 12,
  paddingHorizontal: 14,
  paddingVertical: 13,
  fontSize: 15,
  color: DARK,
  backgroundColor: '#FFFFFF',
} as const;

export default function CompleteProfileScreen() {
  const language = useLanguageStore((st) => st.language);
  const setLanguage = useLanguageStore((st) => st.setLanguage);
  const { t } = useTranslation();
  const setCompanyName = useAuthStore((st) => st.setCompanyName);
  const refreshProfile = useAuthStore((st) => st.refreshProfile);
  const existingName = useAuthStore((st) => st.customer?.name ?? '');

  const [fullName, setFullName] = useState(existingName);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [nameFocused, setNameFocused] = useState(false);

  const persistProfile = async (skip = false) => {
    if (loading) return;
    setLoading(true);
    setErrorMessage(null);
    void Haptics.impactAsync(
      skip ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium,
    ).catch(() => undefined);

    try {
      const trimmed = fullName.trim();
      if (!skip && trimmed) {
        setCompanyName(trimmed);
        await updateProfile({
          fullName: trimmed,
          language,
        });
        await refreshProfile().catch(() => undefined);
      } else if (!skip) {
        setErrorMessage('Please enter your full name.');
        setLoading(false);
        return;
      } else {
        await updateProfile({ language }).catch(() => undefined);
      }

      // Always collect a delivery site before home — skip profile name still requires a site.
      router.replace('/delivery-location' as Href);
    } catch (error) {
      const apiErr = error as ApiError;
      setErrorMessage(apiErr?.message ?? 'Failed to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    void persistProfile(false);
  };

  const handleSkipProfile = () => {
    void persistProfile(true);
  };

  const handleLanguageSelect = (lang: AppLanguage) => {
    setLanguage(lang);
    Haptics.selectionAsync();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: GOLD }} edges={['top']}>
      <View style={{ height: 3, backgroundColor: 'rgba(0,0,0,0.12)' }}>
        <View
          style={{
            width: '80%',
            height: '100%',
            backgroundColor: DARK,
            borderRadius: 2,
          }}
        />
      </View>

      <YellowBackHeader
        rightElement={
          <TouchableOpacity
            onPress={handleSkipProfile}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel={t('skipProfile')}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: DARK }}>{t('skipProfile')}</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: 110,
        }}
        showsVerticalScrollIndicator={false}
        bounces={false}
        keyboardShouldPersistTaps="handled">
        <View
          style={{
            backgroundColor: CREAM,
            borderRadius: 20,
            padding: 24,
            shadowColor: WARM_SHADOW,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.18,
            shadowRadius: 20,
            elevation: 10,
          }}>
          <Text
            style={{
              fontSize: 22,
              fontWeight: '800',
              color: DARK,
              textAlign: 'center',
              marginBottom: 6,
            }}>
            {t('completeProfileTitle')}
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: '#666',
              textAlign: 'center',
              lineHeight: 20,
              marginBottom: 24,
            }}>
            {t('completeProfileSubtitle')}
          </Text>

          <View style={{ marginBottom: 28 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <Ionicons name="person-outline" size={15} color="#888" />
              <Text style={{ fontSize: 13, fontWeight: '600', color: DARK }}>{t('fullName')}</Text>
            </View>
            <TextInput
              style={{
                ...inputStyle,
                borderColor: nameFocused ? GOLD : WARM_BORDER,
              }}
              placeholder="Enter your full name"
              placeholderTextColor="#BBAA88"
              value={fullName}
              onChangeText={setFullName}
              onFocus={() => setNameFocused(true)}
              onBlur={() => setNameFocused(false)}
            />
          </View>

          {errorMessage ? (
            <Text style={{ color: '#C62828', fontSize: 13, marginBottom: 16, textAlign: 'center' }}>
              {errorMessage}
            </Text>
          ) : null}

          <Text style={{ fontSize: 13, fontWeight: '700', color: '#666', marginBottom: 8 }}>
            {t('chooseLanguage')}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: '#FFFFFF',
              borderRadius: 12,
              borderWidth: 1.5,
              borderColor: WARM_BORDER,
              padding: 4,
              marginBottom: 20,
            }}>
            <TouchableOpacity
              onPress={() => handleLanguageSelect('en')}
              activeOpacity={0.85}
              style={{
                flex: 1,
                borderRadius: 9,
                paddingVertical: 10,
                alignItems: 'center',
                backgroundColor: language === 'en' ? DARK : 'transparent',
              }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '800',
                  color: language === 'en' ? '#FFFFFF' : DARK,
                }}>
                {t('english')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleLanguageSelect('hi')}
              activeOpacity={0.85}
              style={{
                flex: 1,
                borderRadius: 9,
                paddingVertical: 10,
                alignItems: 'center',
                backgroundColor: language === 'hi' ? DARK : 'transparent',
              }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '800',
                  color: language === 'hi' ? '#FFFFFF' : DARK,
                }}>
                {t('hindi')}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
            <Ionicons name="shield-checkmark-outline" size={13} color="#AAA" />
            <Text
              style={{
                fontSize: 10,
                color: '#AAA',
                fontWeight: '600',
                letterSpacing: 0.5,
              }}>
              {t('isoSecurity')}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: GOLD,
          paddingHorizontal: 20,
          paddingTop: 14,
          paddingBottom: 32,
          borderTopWidth: 1,
          borderTopColor: 'rgba(0,0,0,0.08)',
        }}>
        <TouchableOpacity
          onPress={handleContinue}
          activeOpacity={0.85}
          disabled={loading}
          style={{
            backgroundColor: DARK,
            borderRadius: 50,
            paddingVertical: 16,
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 6,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 10,
            elevation: 8,
            opacity: loading ? 0.85 : 1,
          }}>
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text
              style={{
                fontSize: 16,
                fontWeight: '800',
                color: '#FFFFFF',
                letterSpacing: 0.2,
              }}>
              {t('continueBtn')} →
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
