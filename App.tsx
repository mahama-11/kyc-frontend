
import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Outlet, useSearchParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ConsoleLayout } from './components/ConsoleLayout';
import { AuthProvider, useAuth } from './AuthContext';
import { PermissionProvider } from './PermissionContext';
import { LanguageProvider, useLanguage } from './LanguageContext';
import { ToastProvider } from './components/Toast'; 
import { CONFIG } from './services/config';
import { en } from './locales/en';
import { zh } from './locales/zh';
import { th } from './locales/th';
import { my } from './locales/my';
import { id } from './locales/id';
import { ms } from './locales/ms';
import { tl } from './locales/tl';
import { vi } from './locales/vi';
import { Translation } from './types';
import { Home } from './pages/Home';
import { Products } from './pages/Products';
import { Solutions } from './pages/Solutions';
import { Developers } from './pages/Developers';
import { Pricing } from './pages/Pricing';
import { Playground } from './pages/Playground';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Onboarding } from './pages/Onboarding';
import { Console } from './pages/Console';
import { Admin } from './pages/Admin';
import { ChatWidget } from './components/ChatWidget';
import { Button } from './components/UI';
import { AccountLayout } from './pages/account/Layout';
import { AccountProfile } from './pages/account/Profile';
import { Security } from './pages/account/Security';
import { AccountPreferences } from './pages/account/Preferences';
import { ActionLiveness } from './pages/ActionLiveness';
import { Privacy } from './pages/Privacy';

// Attendance H5 App Imports
import { AttendanceLayout } from './pages/attendance/Layout';
import { AttendanceEnrollment } from './pages/attendance/Enrollment';
import { AttendancePunch } from './pages/attendance/Punch';

// Attendance Console Admin Imports
import { AttendanceAdminDashboard } from './pages/console/attendance/AdminDashboard';

// Re-export for backward compatibility
export { useLanguage };

interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  lang: import('./types').Language; 
  setLang: (lang: import('./types').Language) => void;
  t: Translation;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => {},
  lang: 'en',
  setLang: () => {},
  t: en,
});

export const useTheme = () => useContext(ThemeContext);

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

const translations: Record<string, Translation> = { en, zh, th, my, id, ms, tl, vi };

const ThemeLanguageComposer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { lang, setLang } = useLanguage();
    const t = translations[lang] || en;
    
    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('vl_theme');
            if (saved === 'light' || saved === 'dark') return saved;
            if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
        }
        return 'light';
    });

    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('vl_theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, lang, setLang, t }}>
            {children}
        </ThemeContext.Provider>
    );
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
        <ThemeLanguageComposer>
          <AuthProvider>
            <PermissionsWrapper>
              <ToastProvider>
                <BrowserRouter>
                  <Routes>
                    {/* Public Routes with standard Layout */}
                    <Route element={<Layout><Outlet /><ChatWidget /></Layout>}>
                      <Route index element={<Home />} />
                      <Route path="/products" element={<Products />} />
                      <Route path="/developers" element={<Developers />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      <Route path="/privacy" element={<Privacy />} />
                      <Route path="/onboarding" element={
                        <ProtectedRoute>
                          <Onboarding />
                        </ProtectedRoute>
                      } />
                    </Route>
                    
                    {/* Account Settings Routes */}
                    <Route path="/account" element={
                        <ProtectedRoute>
                            <AccountLayout />
                            <ChatWidget />
                        </ProtectedRoute>
                    }>
                      <Route index element={<Navigate to="/account/profile" replace />} />
                      <Route path="profile" element={<AccountProfile />} />
                      <Route path="security" element={<Security />} />
                      <Route path="preferences" element={<AccountPreferences />} />
                    </Route>

                    {/* Protected Routes (Pages requiring login) */}
                    <Route element={
                        <ProtectedRoute allowEmbed={true}>
                            <Layout><Outlet /><ChatWidget /></Layout>
                        </ProtectedRoute>
                    }>
                        <Route path="/solutions" element={<Solutions />} />
                        <Route path="/pricing" element={<Pricing />} />
                        <Route path="/contact" element={<div className="h-[50vh] flex items-center justify-center text-2xl font-bold text-slate-400">Contact Form Placeholder</div>} />
                        <Route path="/playground" element={<Playground />} />
                        <Route path="/playground/:featureId" element={<Playground />} />
                        
                        {/* Onboarding Route */}
                        <Route path="/onboarding" element={<Onboarding />} />
                    </Route>

                    {/* Standalone Liveness Routes (No Layout/ChatWidget for Embed) */}
                    <Route element={
                        <ProtectedRoute allowEmbed={true}>
                            <Outlet />
                        </ProtectedRoute>
                    }>
                        <Route path="/action-liveness" element={<ActionLiveness />} />
                    </Route>

                    {/* Standalone Attendance H5 App Routes */}
                    <Route path="/attendance" element={<AttendanceLayout><Outlet /></AttendanceLayout>}>
                        <Route index element={<Navigate to="/attendance/punch" replace />} />
                        <Route path="enroll" element={<AttendanceEnrollment />} />
                        <Route path="punch" element={<AttendancePunch />} />
                    </Route>
                    
                    {/* Account Routes (Protected, but NO ConsoleLayout) */}
                    <Route path="/account/*" element={
                      <ProtectedRoute>
                          <AccountLayout />
                      </ProtectedRoute>
                    }>
                        <Route path="profile" element={<AccountProfile />} />
                        <Route path="security" element={<Security />} />
                        <Route path="preferences" element={<AccountPreferences />} />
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
                        <Route path="/console/*" element={<Console />} />
                        <Route path="/attendance-admin" element={<AttendanceAdminDashboard />} />
                        <Route path="/admin/*" element={
                            <AdminGuard>
                                <Admin />
                            </AdminGuard>
                        } />
                    </Route>
                    
                    {/* 404 Handler instead of Redirect to Home */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                  
                </BrowserRouter>
              </ToastProvider>
            </PermissionsWrapper>
          </AuthProvider>
        </ThemeLanguageComposer>
    </LanguageProvider>
  );
};

export default App;
