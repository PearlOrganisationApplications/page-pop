import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

type ThemeType = "Light" | "Dark";

interface ThemeContextProps {
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextProps>({
  theme: "Light",
  setTheme: () => {},
  toggleTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeType>("Light");

  useEffect(() => {
    (async () => {
      const storedTheme = await AsyncStorage.getItem("theme-storage");
      if (storedTheme) setThemeState(storedTheme as ThemeType);
    })();
  }, []);

  const setTheme = async (newTheme: ThemeType) => {
    setThemeState(newTheme);
    await AsyncStorage.setItem("theme-storage", newTheme);
  };

  const toggleTheme = async () => {
    const newTheme = theme === "Light" ? "Dark" : "Light";
    setThemeState(newTheme);
    await AsyncStorage.setItem("theme-storage", newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
 
export const useThemeStore = () => useContext(ThemeContext);
