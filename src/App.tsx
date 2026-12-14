import { Route, Routes } from 'react-router-dom';
import { AuthProvider } from './state/auth';
import { LocaleProvider } from './state/locale';
import { ThemeProvider } from './state/theme';
import { ProtectedShell } from './components/ProtectedShell';
import { RequirePermission } from './components/RequirePermission';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { MembersPage } from './pages/MembersPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { SettingsPage } from './pages/SettingsPage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { ForbiddenPage } from './pages/ForbiddenPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedShell />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/members" element={<MembersPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/search" element={<SearchResultsPage />} />
              <Route path="/403" element={<ForbiddenPage />} />
              <Route
                path="/admin"
                element={
                  <RequirePermission permission="system:manage">
                    <AdminPage />
                  </RequirePermission>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </AuthProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}
