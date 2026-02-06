import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { VenueCategory } from '../types';
import { createVenue, CreateVenueInput } from '../services/businessService';
import { spacing, radius, fontSize } from '../theme';

interface BusinessOnboardingScreenProps {
  onComplete: () => void;
}

const CATEGORIES: { value: VenueCategory; label: string; icon: string }[] = [
  { value: 'cafe', label: 'Cafe', icon: 'coffee' },
  { value: 'bar', label: 'Bar', icon: 'moon' },
  { value: 'restaurant', label: 'Restaurant', icon: 'compass' },
  { value: 'shop', label: 'Shop', icon: 'shopping-bag' },
  { value: 'gym', label: 'Gym', icon: 'activity' },
  { value: 'cultural_space', label: 'Cultural Space', icon: 'film' },
  { value: 'other', label: 'Other', icon: 'grid' },
];

const BusinessOnboardingScreen: React.FC<BusinessOnboardingScreenProps> = ({ onComplete }) => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState<VenueCategory>('cafe');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = () => {
    if (step === 1 && name && address) {
      setStep(2);
    }
  };

  const handleSubmit = async () => {
    if (!user) return;
    setIsSubmitting(true);

    try {
      const input: CreateVenueInput = {
        name,
        address,
        latitude: 32.0853 + (Math.random() - 0.5) * 0.01,
        longitude: 34.7818 + (Math.random() - 0.5) * 0.01,
        category,
      };
      await createVenue(user.id, input);
      onComplete();
    } catch (err) {
      console.error('Failed to create venue:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.stepLabel, { color: colors.textTertiary }]}>
            Step {step} of 2
          </Text>
          <Text style={[styles.title, { color: colors.text }]}>
            {step === 1 ? 'Your Venue' : 'Category'}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {step === 1
              ? 'Tell us about your place'
              : 'What kind of venue is this?'}
          </Text>
        </View>

        {/* Progress bar */}
        <View style={[styles.progressBar, { backgroundColor: colors.borderSubtle }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.text,
                width: step === 1 ? '50%' : '100%',
              },
            ]}
          />
        </View>

        {step === 1 ? (
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Venue Name</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                value={name}
                onChangeText={setName}
                placeholder="e.g., The Blue Note"
                placeholderTextColor={colors.textTertiary}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Address</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                value={address}
                onChangeText={setAddress}
                placeholder="Start typing an address..."
                placeholderTextColor={colors.textTertiary}
              />
            </View>
          </View>
        ) : (
          <View style={styles.categoryGrid}>
            {CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat.value}
                style={[
                  styles.categoryCard,
                  {
                    backgroundColor: category === cat.value ? colors.text : colors.surface,
                    borderColor: category === cat.value ? colors.text : colors.border,
                  },
                ]}
                onPress={() => setCategory(cat.value)}
                activeOpacity={0.7}
              >
                <Feather
                  name={cat.icon as any}
                  size={24}
                  color={category === cat.value ? colors.background : colors.text}
                />
                <Text
                  style={[
                    styles.categoryLabel,
                    {
                      color: category === cat.value ? colors.background : colors.text,
                    },
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Action Button */}
        <TouchableOpacity
          style={[
            styles.actionButton,
            {
              backgroundColor: colors.buttonPrimary,
              opacity: step === 1 && (!name || !address) ? 0.4 : 1,
            },
          ]}
          onPress={step === 1 ? handleNext : handleSubmit}
          disabled={(step === 1 && (!name || !address)) || isSubmitting}
          activeOpacity={0.8}
        >
          <Text style={[styles.actionButtonText, { color: colors.buttonPrimaryText }]}>
            {step === 1 ? 'Continue' : isSubmitting ? 'Creating...' : 'Create Venue'}
          </Text>
          {step === 1 && (
            <Feather name="arrow-right" size={18} color={colors.buttonPrimaryText} />
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: 100,
    paddingBottom: 40,
  },
  header: {
    marginBottom: spacing.xl,
  },
  stepLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSize.xxxl,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: fontSize.md,
    marginTop: spacing.sm,
  },
  progressBar: {
    height: 2,
    borderRadius: 1,
    marginBottom: spacing.xxl,
  },
  progressFill: {
    height: '100%',
    borderRadius: 1,
  },
  form: {
    gap: spacing.xl,
  },
  inputGroup: {
    gap: spacing.sm,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  input: {
    height: 52,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    fontSize: fontSize.md,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  categoryCard: {
    width: '47%',
    alignItems: 'center',
    paddingVertical: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: spacing.sm,
  },
  categoryLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: radius.full,
    marginTop: spacing.xxl,
    gap: spacing.sm,
  },
  actionButtonText: {
    fontSize: fontSize.md,
    fontWeight: '700',
  },
});

export default BusinessOnboardingScreen;
