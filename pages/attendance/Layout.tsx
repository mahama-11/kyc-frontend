import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useI18n } from '../../I18nContext';
import { SUPPORTED_LANGUAGES } from '../../constants';

// Layout component specifically for the standalone H5 Attendance App
export const AttendanceLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [isTokenValid, setIsTokenValid] = useState(false);
    const { lang, setLang, t } = useI18n();

    useEffect(() => {
        // Extract Magic Link token from URL
        const token = searchParams.get('token');
        if (token) {
            // Save to sessionStorage so it survives page reloads within the session
            sessionStorage.setItem('attendance_token', token);
            
            // Clean up the URL for security and aesthetics
            const newUrl = window.location.pathname;
            window.history.replaceState({}, document.title, newUrl);
            setIsTokenValid(true);
        } else {
            const existingToken = sessionStorage.getItem('attendance_token');
            if (existingToken) {
                setIsTokenValid(true);
            } else {
                // No token found, maybe redirect to an error page or show a message
                console.error('No magic link token found');
            }
        }
    }, [searchParams]);

    if (!isTokenValid) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
                <div className="bg-white p-6 rounded-xl shadow-sm text-center max-w-sm w-full">
                    <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 mb-2">{t.attendance.invalid_access || 'Invalid Access'}</h2>
                    <p className="text-slate-500 text-sm mb-6">{t.attendance.invalid_access_desc || 'Please scan the valid QR code provided by your company to access this page.'}</p>
                </div>
            </div>
        );
    }

    // Allowed languages for H5 Attendance
    const h5Langs = ['en', 'zh', 'th', 'ms', 'id'];
    const langs = SUPPORTED_LANGUAGES.filter(l => h5Langs.includes(l));

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased overflow-x-hidden selection:bg-blue-100 selection:text-blue-900 flex flex-col max-w-md mx-auto relative shadow-2xl">
            {/* Simple Language Switcher for H5 */}
            <div className="absolute top-4 right-4 z-50">
                <select 
                    value={lang}
                    onChange={(e) => setLang(e.target.value as any)}
                    className="bg-white/80 backdrop-blur-md border border-slate-200 text-slate-600 text-xs rounded-full px-3 py-1.5 shadow-sm appearance-none outline-none focus:ring-2 focus:ring-blue-500"
                >
                    {langs.map(l => (
                        <option key={l} value={l}>{l.toUpperCase()}</option>
                    ))}
                </select>
            </div>
            {children}
        </div>
    );
};
