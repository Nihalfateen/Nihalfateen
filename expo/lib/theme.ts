import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// The idea: Nihal's work is a pile of toy blocks on a desk; pick one up to read it. Type: Gabarito ExtraBold for
// names and block letters, the system face for reading. Motion verb: hop.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#fff4e0",
    foreground: "#2b2118",
    card: "#fffaf0",
    cardForeground: "#2b2118",
    primary: "#d32f3f",
    primaryForeground: "#ffffff",
    secondary: "#f3e5c8",
    secondaryForeground: "#2b2118",
    muted: "#f3e5c8",
    mutedForeground: "#6b5a47",
    destructive: "#b3261e",
    destructiveForeground: "#ffffff",
    border: "#ebdcbd",
    input: "#f3e5c8",
  },
  dark: {
    background: "#1f1a17",
    foreground: "#fff4e0",
    card: "#2a2320",
    cardForeground: "#fff4e0",
    primary: "#ff7b7b",
    primaryForeground: "#1f1a17",
    secondary: "#382f2a",
    secondaryForeground: "#fff4e0",
    muted: "#382f2a",
    mutedForeground: "#c4b5a2",
    destructive: "#ff6b5e",
    destructiveForeground: "#1f1a17",
    border: "#40362f",
    input: "#382f2a",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
