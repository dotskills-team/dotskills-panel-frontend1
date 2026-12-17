"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";
export type Accent = "indigo" | "emerald" | "rose" | "sky";
export type Density = "comfortable" | "compact";

export const THEME_KEY = "dotskills_theme";
export const ACCENT_KEY = "dotskills_accent";
export const DENSITY_KEY = "dotskills_density";

export const ACCENTS: Accent[] = ["indigo", "emerald", "rose", "sky"];

interface ThemeContextType {
  /** The user's choice: light, dark or follow the system. */
  theme: Theme;
  /** What is actually applied right now (never "system"). */
  resolvedTheme: ResolvedTheme;
  accent: Accent;
  density: Density;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  setAccent: (accent: Accent) => void;
  setDensity: (density: Density) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const systemPrefersDark = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-color-scheme: dark)").matches;

const resolve = (theme: Theme): ResolvedTheme =>
  theme === "system" ? (systemPrefersDark() ? "dark" : "light") : theme;

const readStored = <T extends string>(
  key: string,
  allowed: readonly T[],
  fallback: T,
): T => {
  if (typeof window === "undefined") return fallback;
  const value = localStorage.getItem(key);
  return (allowed as readonly string[]).includes(value ?? "")
    ? (value as T)
    : fallback;
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // The inline ThemeScript has already painted the right look before React runs,
  // so state is synced from storage in an effect (keeps SSR and hydration identical).
  const [theme, setThemeState] = useState<Theme>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");
  const [accent, setAccentState] = useState<Accent>("indigo");
  const [density, setDensityState] = useState<Density>("comfortable");

  const applyTheme = useCallback((next: Theme) => {
    const resolved = resolve(next);
    document.documentElement.classList.toggle("dark", resolved === "dark");
    setResolvedTheme(resolved);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    const storedTheme = readStored<Theme>(
      THEME_KEY,
      ["light", "dark", "system"],
      "system",
    );
    setThemeState(storedTheme);
    applyTheme(storedTheme);
    setAccentState(readStored<Accent>(ACCENT_KEY, ACCENTS, "indigo"));
    setDensityState(
      readStored<Density>(DENSITY_KEY, ["comfortable", "compact"], "comfortable"),
    );
  }, [applyTheme]);

  // Follow OS changes while the user is on "system"
  useEffect(() => {
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme, applyTheme]);

  const setTheme = useCallback(
    (next: Theme) => {
      setThemeState(next);
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    },
    [applyTheme],
  );

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setTheme]);

  const setAccent = useCallback((next: Accent) => {
    setAccentState(next);
    localStorage.setItem(ACCENT_KEY, next);
    if (next === "indigo") {
      document.documentElement.removeAttribute("data-accent");
    } else {
      document.documentElement.setAttribute("data-accent", next);
    }
  }, []);

  const setDensity = useCallback((next: Density) => {
    setDensityState(next);
    localStorage.setItem(DENSITY_KEY, next);
    if (next === "comfortable") {
      document.documentElement.removeAttribute("data-density");
    } else {
      document.documentElement.setAttribute("data-density", next);
    }
  }, []);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      accent,
      density,
      toggleTheme,
      setTheme,
      setAccent,
      setDensity,
    }),
    [theme, resolvedTheme, accent, density, toggleTheme, setTheme, setAccent, setDensity],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}

/**
 * Runs before first paint (rendered in <head>) so there is no flash of the wrong
 * theme, accent or density. Static string, no user input: safe to inline.
 */
export function ThemeScript() {
  const code = `(function(){try{var d=document.documentElement,s=localStorage;var t=s.getItem("${THEME_KEY}")||"system";var dark=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(dark)d.classList.add("dark");var a=s.getItem("${ACCENT_KEY}");if(a&&a!=="indigo")d.setAttribute("data-accent",a);var n=s.getItem("${DENSITY_KEY}");if(n==="compact")d.setAttribute("data-density","compact");}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
