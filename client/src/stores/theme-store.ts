import { create } from 'zustand';

type Theme = 'light' | 'dark' | 'system';

interface ThemeStore {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isDark: boolean;
}

const getSystemTheme = (): boolean => {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const getInitialTheme = (): Theme => {
  const stored = localStorage.getItem('theme') as Theme;
  return stored || 'system';
};

const applyTheme = (theme: Theme) => {
  const isDark = theme === 'dark' || (theme === 'system' && getSystemTheme());
  
  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  
  return isDark;
};

export const useThemeStore = create<ThemeStore>((set, get) => ({
  theme: getInitialTheme(),
  isDark: false,
  
  setTheme: (theme) => {
    localStorage.setItem('theme', theme);
    const isDark = applyTheme(theme);
    set({ theme, isDark });
  },
}));

// Initialize theme
const initialTheme = useThemeStore.getState().theme;
const isDark = applyTheme(initialTheme);
useThemeStore.setState({ isDark });

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  const { theme } = useThemeStore.getState();
  if (theme === 'system') {
    const isDark = applyTheme(theme);
    useThemeStore.setState({ isDark });
  }
});
