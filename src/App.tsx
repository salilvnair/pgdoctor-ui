import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { LocksPage } from "./pages/LocksPage";
import { MaintenancePage } from "./pages/MaintenancePage";
import { QueriesPage } from "./pages/QueriesPage";
import { SessionsPage } from "./pages/SessionsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { WaitsPage } from "./pages/WaitsPage";
export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/sessions" element={<SessionsPage />} />
        <Route path="/locks" element={<LocksPage />} />

        <Route path="/queries" element={<QueriesPage />} />
        <Route path="/waits" element={<WaitsPage />} />
        <Route path="/maintenance" element={<MaintenancePage />} />

        <Route path="/settings" element={<SettingsPage />} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AppLayout>
  );
}
