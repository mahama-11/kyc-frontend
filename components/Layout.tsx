
// ... existing imports ...
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Menu, X, Moon, Sun, Globe, ChevronDown, Code2, Briefcase, LogOut, User, LayoutDashboard, Settings, Shield, CreditCard, User as UserIcon } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useI18n } from '../I18nContext';
import { useThemeMode } from '../ThemeContext';
import { SUPPORTED_LANGUAGES, LANGUAGE_LABELS } from '../constants';
import { Avatar } from './UI';
import { UserMenu } from './UserMenu';
import { Footer } from './Footer';
// Explicit relative imports to avoid alias resolution issues in browser
const logoLight = '/res/logo2.png';
const logoDark = '/res/logo.png';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, toggleTheme } = useThemeMode();
  const { lang, setLang, t } = useI18n();
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEmbed = searchParams.get('embed') === 'true';
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  }, [location]);

  // Click outside to close user menu
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const navLinks = [
    { name: t.nav.home, path: '/', icon: LayoutDashboard },
    { name: t.nav.products, path: '/products', icon: Code2 },
    // { name: t.nav.solutions, path: '/solutions', icon: Briefcase },
    // { name: t.nav.pricing, path: '/pricing', icon: CreditCard },
    { name: t.nav.developers, path: '/developers', icon: Code2 },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Filter languages: Only Platform Admin can see 'zh'
  // 保持 Target Region 下拉一致，暂时移除不常用的语言，保留 en, zh, th, id, ms, tl, my
  const allowedLangs = ['en', 'zh', 'th', 'id', 'ms', 'tl', 'my'];
  const visibleLanguages = (user?.isPlatformAdmin 
      ? SUPPORTED_LANGUAGES 
      : SUPPORTED_LANGUAGES.filter(l => l !== 'zh'))
      .filter(l => allowedLangs.includes(l));
      
  const currentLogo = theme === 'dark' ? logoDark : logoLight;

  // Exclude Console and Account routes from using the main layout's header/footer
  const isConsoleOrAccount = location.pathname.startsWith('/console') || location.pathname.startsWith('/account');

  if (isEmbed || isConsoleOrAccount) {
    return (
      <div className="min-h-screen flex flex-col font-sans bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <main className="flex-grow">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Navigation */}
      <nav
        className={`fixed w-full z-50 transition-all duration-300 ${
          isScrolled || isMenuOpen
            ? 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-lg border-b border-slate-200 dark:border-slate-800'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 group">
              <img 
                src={currentLogo} 
                alt="Verilocale" 
                className="h-14 w-auto object-contain transition-all"
              />
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-sm font-medium hover:text-primary-500 transition-colors ${
                    location.pathname === link.path ? 'text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />

              {/* Theme Toggle (Hidden when logged in) */}
              {!user && (
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-300"
                  aria-label="Toggle Theme"
                >
                  {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>
              )}

              {/* Lang Toggle */}
              <div className="relative group">
                <button className="flex items-center space-x-1 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary-500 p-2">
                  <Globe size={18} />
                  <span className="uppercase">{lang}</span>
                  <ChevronDown size={14} />
                </button>
                <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-100 dark:border-slate-700 opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all transform origin-top-right">
                  <div className="max-h-64 overflow-y-auto custom-scrollbar">
                    {visibleLanguages.map((l) => (
                      <button
                        key={l}
                        onClick={() => setLang(l)}
                        className={`block w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 ${
                          lang === l ? 'text-primary-500 font-semibold' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {LANGUAGE_LABELS[l]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Auth Buttons */}
              {user ? (
                 <UserMenu />
              ) : (
                <div className="flex items-center space-x-3">
                   <Link to="/login" className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-primary-600">
                      {t.nav.login}
                   </Link>
                   <Link
                    to="/register"
                    className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2 rounded-full text-sm font-semibold transition-all hover:shadow-lg hover:shadow-primary-500/25"
                  >
                    {t.nav.register}
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 text-slate-600 dark:text-slate-300"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 px-4 py-6 space-y-4 animate-slide-up shadow-2xl">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="flex items-center space-x-3 text-base font-medium text-slate-600 dark:text-slate-300 p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
              >
                <link.icon size={18} />
                <span>{link.name}</span>
              </Link>
            ))}
            
            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
               {user ? (
                 <div className="space-y-3">
                   <div className="flex items-center gap-3 px-3">
                      <Avatar name={user.name || user.email} email={user.email} src={user.avatar} size="sm" />
                      <div className="text-sm">
                        <p className="font-medium dark:text-white">{user.name}</p>
                        <p className="text-slate-500 text-xs">{user.email}</p>
                      </div>
                   </div>
                   <Link to="/account/profile" className="block px-3 py-2 text-sm text-slate-600 dark:text-slate-300">User Settings</Link>
                   <Link to="/console" className="block px-3 py-2 text-sm text-slate-600 dark:text-slate-300">{t.common.dashboard}</Link>
                   {user.role === 'admin' && (
                       <Link to="/admin" className="block px-3 py-2 text-sm text-red-600">{t.common.admin_portal}</Link>
                   )}

                   <button 
                     onClick={(e) => { e.preventDefault(); toggleTheme(); }} 
                     className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm text-slate-600 dark:text-slate-300"
                   >
                     {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                     {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                   </button>

                   <button onClick={handleLogout} className="block w-full text-left px-3 py-2 text-sm text-slate-600">{t.common.logout}</button>
                 </div>
               ) : (
                 <div className="grid grid-cols-2 gap-3">
                    <Link to="/login" className="flex justify-center py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium">
                      {t.nav.login}
                    </Link>
                    <Link to="/register" className="flex justify-center py-2 rounded-lg bg-primary-600 text-white text-sm font-medium">
                      {t.nav.register}
                    </Link>
                 </div>
                 
               )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-4 w-full">
                {!user && (
                <button onClick={toggleTheme} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-300">
                  {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                )}
                <div className="flex space-x-2 overflow-x-auto pb-1 flex-1">
                  {visibleLanguages.map((l) => (
                    <button
                      key={l}
                      onClick={() => setLang(l)}
                      className={`px-2 py-1 text-xs rounded uppercase font-bold whitespace-nowrap ${
                        lang === l ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300' : 'text-slate-500'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-grow pt-20">
        {children}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};
