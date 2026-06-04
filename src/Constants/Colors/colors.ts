import { MD3LightTheme, MD3DarkTheme } from "react-native-paper";

const COLORS = {
  background: "#F8F9FA", // Soft off-white
  text: "#212529", // Dark, readable text
  textSecondary: "#6C757D", // Lighter grey for subtitles
  primary: "#5630B2", // A friendly, modern blue for accents
  secondary: "#F59E0B",
  lightGrey: "#E9ECEF", // For borders and subtle backgrounds
  white: "#FFFFFF",
  lightPrimary: "#5730b240",

  border: "#eee",
  tabBar: "#2C2B47",
  activePill: "#FFFFFF",
  activeText: "#2C2B47",
  inactiveIcon: "#FFFFFF",
  shadow: "#00000030",
  red: "#FF4458",
};

export default COLORS;



export const LightTheme = {
  ...MD3LightTheme,
  dark: false,
  colors: {
    ...MD3LightTheme.colors,

    // Brand colors
    primary: "#5630B2",
    secondary: "#F59E0B",
    lightPrimary: "#5730b240",
    lightSecondary: "#FFF7D1",

    // Background layers
    background: "#FFFFFF",       // main background
    surface: "#F8F9FA",          // slightly elevated cards
    surfaceVariant: "#F1F3F6",   // for grouped content areas

    // Texts
    text: "#1E1E1E",
    subText: "#6C6C6C",          // for secondary labels
    disabledText: "#A1A1A1",     // for disabled elements

    // Borders and shadows
    border: "#eee",
    shadow: "#00000020",

    // UI accents
    card: "#ffff",
    notification: "#2196F3",
    tabBar: "#2C2B47",
    activePill: "#FFFFFF",
    activeText: "#2C2B47",
    inactiveIcon: "#FFFFFF",
    white: "#FFFFFF",
    Cartbutton: "#1F2937",
    red: "#FF6B6B"

  },
};

export const DarkTheme = {
  ...MD3DarkTheme,
  dark: true,
  colors: {
    ...MD3DarkTheme.colors,

    // Brand colors
    primary: "#5630B2",
    secondary: "#F59E0B",
    lightPrimary: "#5730b240",
    lightSecondary: "#FFF7D1",

    // Background layers
    background: "#121212",       // base
    surface: "#1E1E1E",          // cards and sheets
    surfaceVariant: "#2A2A2A",   // elevated or secondary areas

    // Texts
    text: "#FFFFFF",
    subText: "#B3B3B3",          // slightly muted
    disabledText: "#6E6E6E",

    // Borders and shadows
    border: "#2D2D2D",
    shadow: "#00000080",

    // UI accents
    card: "#1f1f1f",
    notification: "#42A5F5",
    white: "#FFFFFF",
    Cartbutton: "#1F2937",
    red: "#FF6B6B"
  },
};
