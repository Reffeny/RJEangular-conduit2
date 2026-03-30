import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './core/auth/AuthContext';
import Header from './core/layout/Header';
import Footer from './core/layout/Footer';
import ProtectedRoute from './core/auth/ProtectedRoute';

const HomePage = lazy(() => import('./features/article/pages/HomePage'));
const AuthPage = lazy(() => import('./features/article/pages/AuthPage'));
const ArticlePage = lazy(() => import('./features/article/pages/ArticlePage'));
const EditorPage = lazy(() => import('./features/article/pages/EditorPage'));
const ProfilePage = lazy(() => import('./features/profile/pages/ProfilePage'));
const SettingsPage = lazy(() => import('./features/settings/SettingsPage'));

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Header />
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/tag/:tag" element={<HomePage />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage />} />
            <Route path="/article/:slug" element={<ArticlePage />} />
            <Route
              path="/editor"
              element={
                <ProtectedRoute>
                  <EditorPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/editor/:slug"
              element={
                <ProtectedRoute>
                  <EditorPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/profile/:username" element={<ProfilePage />} />
            <Route path="/profile/:username/favorites" element={<ProfilePage />} />
          </Routes>
        </Suspense>
        <Footer />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
