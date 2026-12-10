import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { TerminalPage } from "./pages/TerminalPage";
import { AcademyPage } from "./pages/Academy";
import { CoursePage } from "./pages/CoursePage";
import { AtlasPage } from "./pages/Atlas";
import { KnowledgePage } from "./pages/Knowledge";
import { LabsPage } from "./pages/Labs";
import { TranslatorPage } from "./pages/Translator";
import { CloudPage } from "./pages/Cloud";
import { SystemPage } from "./pages/System";
import { ProfilePage } from "./pages/Profile";
import { SettingsPage } from "./pages/Settings";
import { Onboarding } from "./pages/Onboarding";
import { useAppStore } from "./store";
import { applyTheme } from "./themes";

export default function App() {
  const settings = useAppStore((s) => s.settings);

  useEffect(() => {
    applyTheme(settings.themeId, settings.accent);
  }, [settings.themeId, settings.accent]);

  if (!settings.onboardingDone) {
    return <Onboarding />;
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/terminal" element={<TerminalPage />} />
        <Route path="/academy" element={<AcademyPage />} />
        <Route path="/academy/:courseId" element={<CoursePage />} />
        <Route path="/atlas" element={<AtlasPage />} />
        <Route path="/knowledge" element={<KnowledgePage />} />
        <Route path="/labs" element={<LabsPage />} />
        <Route path="/translator" element={<TranslatorPage />} />
        <Route path="/cloud" element={<CloudPage />} />
        <Route path="/system" element={<SystemPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
