import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { spacing, radius, fontSize } from '../theme';

interface RoleSelectScreenProps {
  onRoleSelected: (role: UserRole) => void;
}

const RoleSelectScreen: React.FC<RoleSelectScreenProps> = ({ onRoleSelected }) => {
  const { colors } = useTheme();
  const { setRole } = useAuth();

  const handleSelect = (role: UserRole) => {
    setRole(role);
    onRoleSelected(role);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.logo, { color: colors.text }]}>Heer</Text>
        <Text style={[styles.tagline, { color: colors.textSecondary }]}>
          Hyper-local music radio{'\n'}for real places
        </Text>

        <View style={styles.options}>
          <TouchableOpacity
            style={[styles.optionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => handleSelect('listener')}
            activeOpacity={0.7}
          >
            <View style={[styles.iconCircle, { backgroundColor: colors.background }]}>
              <Feather name="headphones" size={28} color={colors.text} />
            </View>
            <Text style={[styles.optionTitle, { color: colors.text }]}>Listener</Text>
            <Text style={[styles.optionDesc, { color: colors.textSecondary }]}>
              Discover music playing{'\n'}at places around you
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.optionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => handleSelect('business')}
            activeOpacity={0.7}
          >
            <View style={[styles.iconCircle, { backgroundColor: colors.background }]}>
              <Feather name="radio" size={28} color={colors.text} />
            </View>
            <Text style={[styles.optionTitle, { color: colors.text }]}>Business</Text>
            <Text style={[styles.optionDesc, { color: colors.textSecondary }]}>
              Share what's playing{'\n'}at your venue
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  logo: {
    fontSize: 48,
    fontWeight: '200',
    letterSpacing: 8,
  },
  tagline: {
    fontSize: fontSize.md,
    textAlign: 'center',
    marginTop: spacing.md,
    lineHeight: 22,
  },
  options: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.xxxl,
    width: '100%',
  },
  optionCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.xl,
    borderRadius: radius.xl,
    borderWidth: 1,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  optionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  optionDesc: {
    fontSize: fontSize.sm,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default RoleSelectScreen;
