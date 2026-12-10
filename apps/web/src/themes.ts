import type { ThemeDefinition } from "@fahimx/shared-types";

export const THEMES: ThemeDefinition[] = [
  {
    id: "fahimx-graphite",
    name: "FahimX Graphite",
    kind: "dark",
    colors: {
      bg: "#0d0f12", surface: "#14171c", surfaceAlt: "#1a1e25", border: "#262b34",
      text: "#e7e9ec", textDim: "#8b93a1", accent: "#34d399", accentDim: "#1f7a5c",
      success: "#34d399", warning: "#fbbf24", danger: "#f87171",
      terminalBg: "#0a0c0f", terminalFg: "#d6dae0", terminalCursor: "#34d399",
    },
  },
  {
    id: "oled-black",
    name: "OLED Black",
    kind: "dark",
    colors: {
      bg: "#000000", surface: "#0a0a0a", surfaceAlt: "#111111", border: "#1f1f1f",
      text: "#e8e8e8", textDim: "#777777", accent: "#10b981", accentDim: "#065f46",
      success: "#10b981", warning: "#eab308", danger: "#ef4444",
      terminalBg: "#000000", terminalFg: "#e0e0e0", terminalCursor: "#10b981",
    },
  },
  {
    id: "one-half-dark",
    name: "One Half Dark",
    kind: "dark",
    colors: {
      bg: "#282c34", surface: "#2c313a", surfaceAlt: "#343a45", border: "#3e4451",
      text: "#abb2bf", textDim: "#5c6370", accent: "#98c379", accentDim: "#4d7a3a",
      success: "#98c379", warning: "#e5c07b", danger: "#e06c75",
      terminalBg: "#1b1d23", terminalFg: "#abb2bf", terminalCursor: "#98c379",
    },
  },
  {
    id: "dracula",
    name: "Dracula",
    kind: "dark",
    colors: {
      bg: "#282a36", surface: "#2f323d", surfaceAlt: "#343746", border: "#44475a",
      text: "#f8f8f2", textDim: "#6272a4", accent: "#50fa7b", accentDim: "#3d9e63",
      success: "#50fa7b", warning: "#f1fa8c", danger: "#ff5555",
      terminalBg: "#282a36", terminalFg: "#f8f8f2", terminalCursor: "#50fa7b",
    },
  },
  {
    id: "nord",
    name: "Nord",
    kind: "dark",
    colors: {
      bg: "#2e3440", surface: "#343b48", surfaceAlt: "#3b4252", border: "#4c566a",
      text: "#eceff4", textDim: "#7b88a1", accent: "#88c0d0", accentDim: "#4e7d8c",
      success: "#a3be8c", warning: "#ebcb8b", danger: "#bf616a",
      terminalBg: "#2e3440", terminalFg: "#eceff4", terminalCursor: "#88c0d0",
    },
  },
  {
    id: "solarized-dark",
    name: "Solarized Dark",
    kind: "dark",
    colors: {
      bg: "#002b36", surface: "#073642", surfaceAlt: "#0a4550", border: "#2c4c55",
      text: "#93a1a1", textDim: "#586e75", accent: "#859900", accentDim: "#5a7a00",
      success: "#859900", warning: "#b58900", danger: "#dc322f",
      terminalBg: "#002b36", terminalFg: "#93a1a1", terminalCursor: "#859900",
    },
  },
  {
    id: "professional-light",
    name: "Professional Light",
    kind: "light",
    colors: {
      bg: "#f6f7f9", surface: "#ffffff", surfaceAlt: "#eef0f4", border: "#d8dce3",
      text: "#1c2330", textDim: "#5b6572", accent: "#0e9f6e", accentDim: "#0b7a56",
      success: "#0e9f6e", warning: "#b45309", danger: "#dc2626",
      terminalBg: "#1c2330", terminalFg: "#e6e9ee", terminalCursor: "#34d399",
    },
  },
  {
    id: "high-contrast",
    name: "High Contrast",
    kind: "dark",
    colors: {
      bg: "#000000", surface: "#000000", surfaceAlt: "#0d0d0d", border: "#ffffff",
      text: "#ffffff", textDim: "#cccccc", accent: "#ffff00", accentDim: "#999900",
      success: "#00ff00", warning: "#ffff00", danger: "#ff0000",
      terminalBg: "#000000", terminalFg: "#ffffff", terminalCursor: "#ffff00",
    },
  },
];

export function applyTheme(themeId: string, accent?: string) {
  const t = THEMES.find((x) => x.id === themeId) ?? THEMES[0];
  const c = { ...t.colors };
  if (accent) {
    c.accent = accent;
    c.accentDim = accent;
    c.terminalCursor = accent;
  }
  const root = document.documentElement;
  root.style.setProperty("--bg", c.bg);
  root.style.setProperty("--surface", c.surface);
  root.style.setProperty("--surface-alt", c.surfaceAlt);
  root.style.setProperty("--border", c.border);
  root.style.setProperty("--text", c.text);
  root.style.setProperty("--text-dim", c.textDim);
  root.style.setProperty("--accent", c.accent);
  root.style.setProperty("--accent-dim", c.accentDim);
  root.style.setProperty("--success", c.success);
  root.style.setProperty("--warning", c.warning);
  root.style.setProperty("--danger", c.danger);
  root.dataset.theme = t.id;
  root.dataset.kind = t.kind;
}
