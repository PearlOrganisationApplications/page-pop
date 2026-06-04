import { useThemeStore } from "../Context/useThemeStore";
import { DarkTheme, LightTheme } from "./colors";

export const useAppTheme = () => {
  const { theme } = useThemeStore();
  return theme === "Light" ? LightTheme.colors : DarkTheme.colors;
};

