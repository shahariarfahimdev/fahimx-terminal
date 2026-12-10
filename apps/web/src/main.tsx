import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { applyTheme } from "./themes";
import { useAppStore } from "./store";

// Apply persisted theme before first paint.
const s = useAppStore.getState().settings;
applyTheme(s.themeId, s.accent);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
