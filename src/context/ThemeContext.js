import React, { createContext, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

const palette = {
  light: {
    background: '#F8F9FE',
    surface: '#FFFFFF',
    border: '#E5E7EB',
    primary: '#5B5CE6',
    text: '#111827',
    muted: '#6B7280',
    subtle: '#F1F2F9',
    danger: '#E45868',
    success: '#15803D',
    warning: '#B7791F',
    navy: '#111827',
  },
  dark: {
    background: '#0F172A',
    surface: '#1E293B',
    border: '#334155',
    primary: '#5B5CE6',
    text: '#F8FAFC',
    muted: '#94A3B8',
    subtle: '#263449',
    danger: '#FB7185',
    success: '#4ADE80',
    warning: '#FBBF24',
    navy: '#111827',
  },
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState('System');
  const isDark = themeMode === 'System' ? systemScheme === 'dark' : themeMode === 'Dark';
  const colors = isDark ? palette.dark : palette.light;
  const value = useMemo(
    () => ({ themeMode, setThemeMode, isDark, colors }),
    [themeMode, isDark, colors],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
