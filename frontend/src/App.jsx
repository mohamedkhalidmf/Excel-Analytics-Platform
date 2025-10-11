import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { checkSession } from './features/auth/authSlice';
import { ThemeProvider } from './contexts/ThemeContext';

// Essential components
import Navbar from './components/Navbar';
import MobileNavigation from './components/MobileNavigation';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import LoadingSkeletons from './components/LoadingSkeletons';

// Lazy-loaded pages with preloading for better performance
const LoginPage = lazy(() => 
  import('./pages/LoginPage').then(module => ({ default: module.default }))
);
const RegisterPage = lazy(() => 
  import('./pages/RegisterPage').then(module => ({ default: module.default }))
);
const ForgotPasswordPage = lazy(() => 
  import('./pages/ForgotPasswordPage').then(module => ({ default: module.default }))
);
const ResetPasswordPage = lazy(() => 
  import('./pages/ResetPasswordPage').then(module => ({ default: module.default }))
);
const Dashboard = lazy(() => 
  import('./pages/Dashboard').then(module => ({ default: module.default }))
);
const UploadPage = lazy(() => 
  import('./pages/UploadPage').then(module => ({ default: module.default }))
);
const AnalysisPage = lazy(() => 
  import('./pages/AnalysisPage').then(module => ({ default: module.default }))
);
const AdminPage = lazy(() => 
  import('./pages/AdminPage').then(module => ({ default: module.default }))
);
const PrivacyPolicyPage = lazy(() => 
  import('./pages/PrivacyPolicyPage').then(module => ({ default: module.default }))
);
const TermsPage = lazy(() => 
  import('./pages/TermsPage').then(module => ({ default: module.default }))
);
const SupportPage = lazy(() => 
  import('./pages/SupportPage').then(module => ({ default: module.default }))
);
const ContactPage = lazy(() => 
  import('./pages/ContactPage').then(module => ({ default: module.default }))
);
const FeedbackPage = lazy(() => 
  import('./pages/FeedbackPage').then(module => ({ default: module.default }))
);
const CookiePolicyPage = lazy(() => 
  import('./pages/CookiePolicyPage').then(module => ({ default: module.default }))
);

function LayoutWithNavbar() {
  return (
    <>
      <Navbar />
      <MobileNavigation />
      <Outlet />
    </>
  );
}

// FloatingWidgetWrapper removed - user requested to remove the floating widget

function App() {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);

  useEffect(() => {
    // Single session check on app load only - no dependency on user to prevent loops
    const token = localStorage.getItem('token');
    if (token && !user) {
      dispatch(checkSession());
    }
  }, [dispatch]); // Remove user dependency to prevent loops

  return (
    <ThemeProvider>
      <Router>
        <Suspense fallback={<LoadingSkeletons.PageLoader />}>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
            <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
            <Route path="/reset-password" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />
            <Route path="/auth" element={<Navigate to="/login" replace />} />

            {/* Protected routes with Navbar */}
            <Route element={<LayoutWithNavbar />}>
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/upload" element={<ProtectedRoute><UploadPage /></ProtectedRoute>} />
              <Route path="/analysis" element={<ProtectedRoute><AnalysisPage/></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
              
              {/* Legal and Support Pages - Public Access */}
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/support" element={<SupportPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
              <Route path="/cookie-policy" element={<CookiePolicyPage />} />
            </Route>

            {/* Fallback: redirect unknown routes to login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </ThemeProvider>
  );
}

export default App;
