"use client";

import React, { createContext, useContext } from "react";
import { useTheme } from "next-themes";

type Theme = "light" | "dark" | "system";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const { theme, setTheme, resolvedTheme } = useTheme();

  const toggleTheme = () => {
    const active = resolvedTheme || theme;
    setTheme(active === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: (theme as Theme) || "system",
        toggleTheme,
        setTheme: (t) => setTheme(t),
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useThemeContext = () => {
  const { theme, setTheme, resolvedTheme } = useTheme();

  const toggleTheme = () => {
    const active = resolvedTheme || theme;
    setTheme(active === "dark" ? "light" : "dark");
  };

  return {
    theme: (resolvedTheme || theme || "light") as "light" | "dark",
    themeMode: (theme || "system") as "light" | "dark" | "system",
    toggleTheme,
    setTheme: (t: string) => setTheme(t),
  };
};

