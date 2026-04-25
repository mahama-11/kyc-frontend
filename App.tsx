
import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Outlet, useSearchParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ConsoleLayout } from './components/ConsoleLayout';
import { AuthProvider, useAuth } from './AuthContext';
import { PermissionProvider } from './PermissionContext';
import { LanguageProvider, useLanguage } from './LanguageContext';
import { I18nProvider, useI18n } from './I18nContext';
import { ThemeProvider, useTheme, useThemeMode } from './ThemeContext';
import { ToastProvider } from './components/Toast'; 
import {
  AccountLayoutPage,
  AccountPreferencesPage,
  AccountProfilePage,
  ActionLivenessPage,
  AdminPage,
  AttendanceAdminDashboardPage,
  AttendanceEnrollmentPage,
  AttendanceLayoutPage,
  AttendancePunchPage,
  AttendanceSiteCenterPage,
  ConsolePage,
  DevelopersPage,
  HomePage,
  LoginPage,
  OnboardingPage,
  PlaygroundPage,
  PricingPage,
  PrivacyPage,
  ProductsPage,
  RegisterPage,
  SecurityPage,
  SolutionsPage,
} from './routeComponents';
import { ChatWidget } from './components/ChatWidget';
import { Button } from './components/UI';

// Re-export for backward compatibility
export { useI18n, useTheme, useThemeMode, useLanguage };

const AdminGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, isLoading } = useAuth();
    if (isLoading) return null;
    if (!user || user.role !== 'admin') return <Navigate to="/console" replace />;
    return <>{children}</>;
};

const ProtectedRoute: React.FC<{ children: React.ReactNode; allowEmbed?: boolean }> = ({ children, allowEmbed = false }) => {
    const { user, isLoading } = useAuth();
    const location = useLocation();
    const [searchParams] = useSearchParams();

    // Note: The logic that checks for 'token' in the URL has been moved to AuthContext.tsx's initializeAuth.
    // This prevents race conditions between the route guard and the context initialization.

    // Allow embedding if enabled via prop and token is present
    if (allowEmbed && searchParams.get('embed_token')) {
        return <>{children}</>;
    }

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        </div>;
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // 只有当用户既没有激活组织，也没有任何组织列表时，才强制 onboarding
    // 我们必须确保用户在 /console 根目录下时，或者其他依赖 org 的路由下被拦截
    const isAllowedPath = location.pathname === '/onboarding' || location.pathname.startsWith('/account');
    const hasAnyOrg = (user.organizations && user.organizations.length > 0);
    
    // 如果没有组织，且访问的是 /console 根目录，我们其实更希望它去 onboarding
    // 但是，如果他正在访问被允许的路径（如 onboarding 本身，或者个人设置），我们就**不要拦截**他。
    if (!user.currentOrgId && !user.isPlatformAdmin && !hasAnyOrg && !isAllowedPath) {
        return <Navigate to="/onboarding" replace />;
    }

    return <>{children}</>;
};

const NotFound: React.FC = () => {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 text-center p-4">
            <h1 className="text-6xl font-bold text-slate-900 dark:text-white mb-4">404</h1>
            <p className="text-xl text-slate-600 dark:text-slate-400 mb-8">Page not found</p>
            <Button onClick={() => window.location.href = '/'}>Go Home</Button>
        </div>
    );
};

const PageLoader: React.FC = () => {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
    </div>;
};

const PermissionsWrapper: React.FC<{children: React.ReactNode}> = ({ children }) => {
    const { user } = useAuth();
    return (
        <PermissionProvider user={user}>
            {children}
        </PermissionProvider>
    )
}

const App: React.FC = () => {
  return (
    <LanguageProvider>
        <I18nProvider>
        <ThemeProvider>
          <AuthProvider>
            <PermissionsWrapper>
              <ToastProvider>
                <BrowserRouter>
                  <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* Public Routes with standard Layout */}
                    <Route element={<Layout><Outlet /><ChatWidget /></Layout>}>
                      <Route index element={<HomePage />} />
                      <Route path="/products" element={<ProductsPage />} />
                      <Route path="/developers" element={<DevelopersPage />} />
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/register" element={<RegisterPage />} />
                      <Route path="/privacy" element={<PrivacyPage />} />
                      <Route path="/onboarding" element={
                        <ProtectedRoute>
                          <OnboardingPage />
                        </ProtectedRoute>
                      } />
                    </Route>
                    
                    {/* Account Settings Routes */}
                    <Route path="/account" element={
                        <ProtectedRoute>
                            <AccountLayoutPage />
                            <ChatWidget />
                        </ProtectedRoute>
                    }>
                      <Route index element={<Navigate to="/account/profile" replace />} />
                      <Route path="profile" element={<AccountProfilePage />} />
                      <Route path="security" element={<SecurityPage />} />
                      <Route path="preferences" element={<AccountPreferencesPage />} />
                    </Route>

                    {/* Protected Routes (Pages requiring login) */}
                    <Route element={
                        <ProtectedRoute allowEmbed={true}>
                            <Layout><Outlet /><ChatWidget /></Layout>
                        </ProtectedRoute>
                    }>
                        <Route path="/solutions" element={<SolutionsPage />} />
                        <Route path="/pricing" element={<PricingPage />} />
                        <Route path="/contact" element={<div className="h-[50vh] flex items-center justify-center text-2xl font-bold text-slate-400">Contact Form Placeholder</div>} />
                        <Route path="/playground" element={<PlaygroundPage />} />
                        <Route path="/playground/:featureId" element={<PlaygroundPage />} />
                        
                        {/* Onboarding Route */}
                        <Route path="/onboarding" element={<OnboardingPage />} />
                    </Route>

                    {/* Standalone Liveness Routes (No Layout/ChatWidget for Embed) */}
                    <Route element={
                        <ProtectedRoute allowEmbed={true}>
                            <Outlet />
                        </ProtectedRoute>
                    }>
                        <Route path="/action-liveness" element={<ActionLivenessPage />} />
                    </Route>

                    {/* Standalone Attendance H5 App Routes */}
                    <Route path="/attendance/site-center" element={<AttendanceSiteCenterPage />} />
                    <Route path="/attendance" element={<AttendanceLayoutPage><Outlet /></AttendanceLayoutPage>}>
                        <Route index element={<Navigate to="/attendance/punch" replace />} />
                        <Route path="enroll" element={<AttendanceEnrollmentPage />} />
                        <Route path="punch" element={<AttendancePunchPage />} />
                    </Route>
                    
                    {/* Account Routes (Protected, but NO ConsoleLayout) */}
                    <Route path="/account/*" element={
                      <ProtectedRoute>
                          <AccountLayoutPage />
                      </ProtectedRoute>
                    }>
                        <Route path="profile" element={<AccountProfilePage />} />
                        <Route path="security" element={<SecurityPage />} />
                        <Route path="preferences" element={<AccountPreferencesPage />} />
                        <Route path="*" element={<Navigate to="/account/profile" replace />} />
                    </Route>

                    {/* Console/Admin Routes (Already Protected) */}
                    <Route element={
                      <ProtectedRoute>
                          <ConsoleLayout>
                              <Outlet />
                              <ChatWidget />
                          </ConsoleLayout>
                      </ProtectedRoute>
                    }>
                        <Route path="/console/*" element={<ConsolePage />} />
                        <Route path="/attendance-admin" element={<AttendanceAdminDashboardPage />} />
                        <Route path="/admin/*" element={
                            <AdminGuard>
                                <AdminPage />
                            </AdminGuard>
                        } />
                    </Route>
                    
                    {/* 404 Handler instead of Redirect to Home */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                  </Suspense>
                  
                </BrowserRouter>
              </ToastProvider>
            </PermissionsWrapper>
          </AuthProvider>
        </ThemeProvider>
        </I18nProvider>
    </LanguageProvider>
  );
};

export default App;
