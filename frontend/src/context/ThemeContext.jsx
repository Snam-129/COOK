import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "cook-theme";
const THEME_VALUES = ["system", "light", "dark"];

// eslint-disable-next-line react-refresh/only-export-components
export const THEME_OPTIONS = [
  { value: "system", label: "Theo thiết bị" },
  { value: "light", label: "Sáng" },
  { value: "dark", label: "Tối" },
];

const ThemeContext = createContext(null);

function getInitialTheme() {
  const savedTheme = window.localStorage.getItem(STORAGE_KEY);
  return THEME_VALUES.includes(savedTheme) ? savedTheme : "system";
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme);

  const setTheme = useCallback((nextTheme) => {
    if (!THEME_VALUES.includes(nextTheme)) {
      throw new Error(`Unsupported theme: ${nextTheme}`);
    }

    window.localStorage.setItem(STORAGE_KEY, nextTheme);
    setThemeState(nextTheme);
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = () => {
      const resolvedTheme =
        theme === "system" ? (mediaQuery.matches ? "dark" : "light") : theme;

      root.dataset.theme = resolvedTheme;
      root.style.colorScheme = resolvedTheme;
    };

    applyTheme();

    if (theme !== "system") return undefined;

    mediaQuery.addEventListener("change", applyTheme);
    return () => mediaQuery.removeEventListener("change", applyTheme);
  }, [theme]);

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
