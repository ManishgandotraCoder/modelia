import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { ThemeProvider } from './contexts/ThemeContext';

// Lazy load components
const Notification = React.lazy(() => import('./components/Notification'));
const ProtectedRoute = React.lazy(() => import('./components/ProtectedRoute'));
const ErrorBoundary = React.lazy(() => import('./components/shared/ErrorBoundary'));
const SkipLink = React.lazy(() => import('./components/shared/SkipLink'));
const NetworkStatus = React.lazy(() => import('./components/shared/NetworkStatus'));

// Lazy load page components
const Login = React.lazy(() => import('./pages/auth/Login'));
const Register = React.lazy(() => import('./pages/auth/Register'));
const Dashboard = React.lazy(() => import('./pages/dashboard/Dashboard'));
const Profile = React.lazy(() => import('./pages/Profile'));

// Loading fallback component
const LoadingFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" aria-hidden="true"></div>
      <p className="text-gray-600">Loading...</p>
      <span className="sr-only">Loading application...</span>
    </div>
  </div>
);

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <Router>
          <div className="App">
            <Suspense fallback={<LoadingFallback />}>
              <SkipLink href="#main-content">Skip to main content</SkipLink>
            </Suspense>
            <Suspense fallback={<LoadingFallback />}>
              <ErrorBoundary>
                <main id="main-content">
                  <Routes>
                    <Route
                      path="/login"
                      element={
                        <Suspense fallback={<LoadingFallback />}>
                          <Login />
                        </Suspense>
                      }
                    />
                    <Route
                      path="/register"
                      element={
                        <Suspense fallback={<LoadingFallback />}>
                          <Register />
                        </Suspense>
                      }
                    />
                    <Route
                      path="/dashboard"
                      element={
                        <Suspense fallback={<LoadingFallback />}>
                          <ProtectedRoute>
                            <Dashboard />
                          </ProtectedRoute>
                        </Suspense>
                      }
                    />
                    <Route
                      path="/profile"
                      element={
                        <Suspense fallback={<LoadingFallback />}>
                          <ProtectedRoute>
                            <Profile />
                          </ProtectedRoute>
                        </Suspense>
                      }
                    />
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                  </Routes>
                </main>
              </ErrorBoundary>
            </Suspense>
            <Suspense fallback={<div></div>}>
              <Notification />
            </Suspense>
            <Suspense fallback={<div></div>}>
              <NetworkStatus />
            </Suspense>
          </div>
        </Router>
      </ThemeProvider>
    </Provider>
  );
}

export default App;