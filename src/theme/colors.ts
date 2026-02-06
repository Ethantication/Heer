// ============================================================
// Heer - Color System
// Light/Dark mode with true inversion
// Pin colors remain constant (music is the only color)
// ============================================================

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  border: string;
  borderSubtle: string;
  icon: string;
  iconSecondary: string;
  overlay: string;
  shimmer: string;
  tabBar: string;
  tabBarBorder: string;
  activeTab: string;
  inactiveTab: string;
  buttonPrimary: string;
  buttonPrimaryText: string;
  statusBar: 'light' | 'dark';
}

export const lightColors: ThemeColors = {
  background: '#FAFAFA',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  text: '#0A0A0A',
  textSecondary: '#4A4A4A',
  textTertiary: '#8A8A8A',
  border: '#E5E5E5',
  borderSubtle: '#F0F0F0',
  icon: '#1A1A1A',
  iconSecondary: '#6A6A6A',
  overlay: 'rgba(0, 0, 0, 0.4)',
  shimmer: '#F0F0F0',
  tabBar: '#FFFFFF',
  tabBarBorder: '#E5E5E5',
  activeTab: '#0A0A0A',
  inactiveTab: '#AAAAAA',
  buttonPrimary: '#0A0A0A',
  buttonPrimaryText: '#FFFFFF',
  statusBar: 'dark',
};

export const darkColors: ThemeColors = {
  background: '#0A0A0A',
  surface: '#141414',
  surfaceElevated: '#1E1E1E',
  text: '#F5F5F5',
  textSecondary: '#B0B0B0',
  textTertiary: '#707070',
  border: '#2A2A2A',
  borderSubtle: '#1A1A1A',
  icon: '#F0F0F0',
  iconSecondary: '#909090',
  overlay: 'rgba(0, 0, 0, 0.7)',
  shimmer: '#1E1E1E',
  tabBar: '#0A0A0A',
  tabBarBorder: '#1E1E1E',
  activeTab: '#F5F5F5',
  inactiveTab: '#555555',
  buttonPrimary: '#F5F5F5',
  buttonPrimaryText: '#0A0A0A',
  statusBar: 'light',
};
