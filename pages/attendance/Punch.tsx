import React, { useState, useEffect } from 'react';

type PunchState = 'init' | 'identity_check' | 'ready' | 'fallback' | 'success';

export const AttendancePunch: React.FC = () => {
    const [state, setState] = useState<PunchState>('init');
    const [currentTime, setCurrentTime] = useState(new Date());
    const [cachedName, setCachedName] = useState<string | null>(null);

    // Clock
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Check device trust (localStorage)
    useEffect(() => {
        const cached = localStorage.getItem('attendance_employee_name');
        if (cached) {
            setCachedName(cached);
            setState('ready');
        } else {
            setState('identity_check');
        }
    }, []);

    const handleIdentify = () => {
        // Mock identity match
        setCachedName('Zhang Ming');
        localStorage.setItem('attendance_employee_name', 'Zhang Ming');
        setState('ready');
    };

    const handleSwitchIdentity = () => {
        localStorage.removeItem('attendance_employee_name');
        setCachedName(null);
        setState('identity_check');
    };

    const handlePunch = () => {
        // Mock fallback logic after 2 failures
        const failCount = parseInt(sessionStorage.getItem('punch_fail_count') || '0');
        if (failCount >= 1) {
            setState('fallback');
            sessionStorage.setItem('punch_fail_count', '0');
        } else {
            sessionStorage.setItem('punch_fail_count', (failCount + 1).toString());
            // In real app, this would trigger liveness
            setTimeout(() => {
                // Get geolocation before success
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        (position) => {
                            console.log('Got location:', position.coords.latitude, position.coords.longitude);
                            setState('success');
                        },
                        (error) => {
                            console.warn('Geolocation failed:', error.message);
                            setState('success'); // Still allow punch-in if GPS fails
                        },
                        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
                    );
                } else {
                    setState('success');
                }
            }, 1500);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-slate-50 relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-blue-100 to-transparent opacity-50 pointer-events-none" />

            {/* Header / Time */}
            <div className="pt-12 pb-8 px-6 text-center relative z-10">
                <div className="text-5xl font-light text-slate-800 tracking-tight tabular-nums">
                    {currentTime.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })}
                    <span className="text-2xl text-slate-400 ml-1">
                        :{currentTime.toLocaleTimeString('en-US', { hour12: false, second: '2-digit' })}
                    </span>
                </div>
                <div className="text-slate-500 mt-2 font-medium">
                    {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
            </div>

            {/* Main Content Area based on State Machine */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10 w-full">
                
                {state === 'identity_check' && (
                    <div className="w-full max-w-sm animate-fade-in flex flex-col items-center">
                        <div className="w-20 h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center text-blue-500 mb-6">
                            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 mb-2">Identify Yourself</h2>
                        <p className="text-slate-500 text-sm text-center mb-8">Enter the last 4 digits of your phone number to verify your identity.</p>
                        
                        <input 
                            type="tel" 
                            maxLength={4}
                            placeholder="e.g. 5678" 
                            className="w-full text-center text-2xl tracking-[0.5em] font-bold border-slate-200 rounded-xl py-4 focus:ring-blue-500 focus:border-blue-500 shadow-sm" 
                        />
                        <button 
                            onClick={handleIdentify}
                            className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold mt-4 hover:bg-slate-800 transition-colors"
                        >
                            Confirm Identity
                        </button>
                    </div>
                )}

                {state === 'ready' && (
                    <div className="w-full flex flex-col items-center animate-fade-in">
                        <h2 className="text-2xl font-bold text-slate-800 mb-8 text-center">
                            Good morning,<br/>
                            <span className="text-blue-600">{cachedName}</span>
                        </h2>

                        {/* The Big Breathing Circle */}
                        <div className="relative group cursor-pointer" onClick={handlePunch}>
                            <div className="absolute inset-0 bg-blue-400 rounded-full animate-ping opacity-20" />
                            <div className="absolute inset-2 bg-blue-300 rounded-full animate-pulse opacity-40" />
                            <div className="w-56 h-56 bg-gradient-to-tr from-blue-600 to-blue-400 rounded-full shadow-2xl shadow-blue-500/40 flex flex-col items-center justify-center text-white relative z-10 transition-transform group-active:scale-95">
                                <svg className="w-16 h-16 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                <span className="text-xl font-bold">Punch In</span>
                            </div>
                        </div>

                        <button onClick={handleSwitchIdentity} className="mt-16 text-slate-400 text-sm hover:text-slate-600 transition-colors">
                            Not {cachedName}? Switch identity
                        </button>
                    </div>
                )}

                {state === 'fallback' && (
                    <div className="w-full max-w-sm flex flex-col items-center animate-fade-in">
                        <div className="w-24 h-24 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-6">
                            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 mb-2">Poor Lighting Condition</h2>
                        <p className="text-slate-500 text-center mb-8 px-4">We couldn't recognize your face clearly. Please take a photo of your surroundings to complete the punch-in.</p>
                        
                        <div className="w-full relative">
                            {/* Hidden file input for native camera */}
                            <input type="file" accept="image/*" capture="environment" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" onChange={() => setState('success')} />
                            <div className="w-full bg-orange-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/30">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                </svg>
                                Take Photo to Punch
                            </div>
                        </div>
                    </div>
                )}

                {state === 'success' && (
                    <div className="w-full flex flex-col items-center animate-fade-in">
                        <div className="w-24 h-24 bg-emerald-500 text-white rounded-full flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/30">
                            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-3xl font-bold text-slate-900 mb-2">Success!</h2>
                        <p className="text-slate-500 mb-1">Punched in at {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        
                        <div className="mt-12 w-full max-w-xs space-y-3">
                            <button onClick={() => {
                                try {
                                    // Try modern close approaches for PWA / WeChat / DingTalk
                                    window.opener = null;
                                    window.open('', '_self');
                                    window.close();
                                    
                                    // Fallback for WeChat specifically
                                    if (typeof (window as any).WeixinJSBridge !== 'undefined') {
                                        (window as any).WeixinJSBridge.call('closeWindow');
                                    }
                                } catch (e) {
                                    // Fallback if browser blocks close
                                    setState('init');
                                    window.location.href = 'about:blank';
                                }
                            }} className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-colors">
                                Close App
                            </button>
                            <button 
                                onClick={() => alert('View My Records feature coming soon in Phase 4')} 
                                className="w-full bg-white border border-slate-200 text-slate-600 py-4 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                            >
                                View My Records
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
