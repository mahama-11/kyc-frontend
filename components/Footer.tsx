import React from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../I18nContext';
import { useThemeMode } from '../ThemeContext';

const logoLight = '/res/logo2.png';
const logoDark = '/res/logo2.png';

export const Footer: React.FC = () => {
    const { theme } = useThemeMode();
    const { t } = useI18n();

    return (
        <footer className="bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                    <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                            <img 
                                src={theme === 'dark' ? logoDark : logoLight} 
                                alt="Verilocale" 
                                className="h-11 w-auto"
                            />
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                            {t.footer.desc}
                        </p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-slate-900 dark:text-white mb-4">{t.nav.products}</h4>
                        <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                            <li><Link to="/products" className="hover:text-primary-500">{t.features.ocr_title}</Link></li>
                            <li><Link to="/products" className="hover:text-primary-500">{t.features.liveness_title}</Link></li>
                            <li><Link to="/products" className="hover:text-primary-500">{t.features.face_title}</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-slate-900 dark:text-white mb-4">{t.nav.developers}</h4>
                        <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                            <li><Link to="/developers" className="hover:text-primary-500">{t.nav.developers}</Link></li>
                            <li><Link to="/developers" className="hover:text-primary-500">{t.footer.links.api_ref}</Link></li>
                            <li><Link to="https://www.verilocale.com/contact-us" className="hover:text-primary-500">{t.footer.links.contact}</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-slate-900 dark:text-white mb-4">{t.footer.legal_header}</h4>
                        <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
                            <li><Link to="/privacy" className="hover:text-primary-500">{t.footer.legal.privacy}</Link></li>
                            <li><span className="cursor-pointer hover:text-primary-500">{t.footer.legal.terms}</span></li>
                            <li><span className="cursor-pointer hover:text-primary-500">{t.footer.legal.compliance}</span></li>
                        </ul>
                    </div>
                </div>
                <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-xs text-slate-400">© {new Date().getFullYear()} Verilocale. {t.footer.rights}</p>
                    <p className="text-xs text-slate-400">
                        {t.footer.partner} <span className="text-slate-500 dark:text-slate-300 font-medium">Verilocale</span>
                    </p>
                </div>
            </div>
        </footer>
    );
};
