// src/context/DashboardContext.tsx
import React, { createContext, useContext, useState, ReactNode } from "react";

interface DashboardState {
  theme: "light" | "dark";
  // Add more global UI state as needed (selected tenant, layout config, etc.)
}

interface DashboardContextProps {
  state: DashboardState;
  setTheme: (t: "light" | "dark") => void;
}

const DashboardContext = createContext<DashboardContextProps | undefined>(undefined);

export const DashboardProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const value: DashboardContextProps = {
    state: { theme },
    setTheme,
  };

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
};

export const useDashboard = () => {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used within DashboardProvider");
  return ctx;
};
