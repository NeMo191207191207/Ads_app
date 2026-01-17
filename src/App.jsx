// src/App.jsx
import { useState, useEffect, createContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Страницы
import AuthPage from './pages/AuthPage';
import AdsPage from './pages/AdsPage';
import MyAdsPage from './pages/MyAdsPage';
import AdDetailPage from './pages/AdDetailPage';
import AdFormPage from './pages/AdFormPage';

// Контекст авторизации
export const AuthContext = createContext();

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  if (loading) {
    return <div>Загрузка...</div>;
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, setIsAuthenticated }}>
      <div className="app">
        <Routes>
          {/* Публичные маршруты */}
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/ads" element={<AdsPage isAuthenticated={isAuthenticated} />} />
          <Route path="/" element={<Navigate to="/ads" replace />} />
          <Route path="/ad/:id" element={<AdDetailPage />} />

          {/* Защищённые маршруты */}
          <Route
            path="/my-ads"
            element={
              isAuthenticated ? <MyAdsPage /> : <Navigate to="/auth" replace />
            }
          />
          <Route
            path="/ad/new"
            element={
              isAuthenticated ? (
                <AdFormPage mode="create" />
              ) : (
                <Navigate to="/auth" replace />
              )
            }
          />
          <Route
            path="/ad/:id/edit"
            element={
              isAuthenticated ? (
                <AdFormPage mode="edit" />
              ) : (
                <Navigate to="/auth" replace />
              )
            }
          />
        </Routes>
      </div>
    </AuthContext.Provider>
  );
}

export default App;