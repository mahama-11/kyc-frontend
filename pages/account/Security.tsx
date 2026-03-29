import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { Smartphone, AlertTriangle, Monitor, Laptop, Globe, LogOut } from 'lucide-react';
import { useAuth } from '../../AuthContext';
import { useToast } from '../../components/Toast';
import { Card, Button, ConfirmDialog, Badge, Input } from '../../components/UI';
import { useTheme } from '../../App';
import { TRANSLATIONS } from '../../constants';
import { apiClient } from '../../lib/api';
import { CONFIG } from '../../services/config';

interface ActiveSession {
    id: string;
    device: string;
    os: string;
    browser: string;
    ip: string;
    location: string;
    last_seen: string;
    is_current: boolean;
}

export const Security: React.FC = () => {
    const { user, updatePassword, deleteAccount, refreshUser } = useAuth();
    const { lang } = useTheme();
    const t = TRANSLATIONS[lang];
    const toast = useToast();

    const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
    const [mfaEnabled, setMfaEnabled] = useState(true);
    
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const [sessions, setSessions] = useState<ActiveSession[]>([]);
    const [loadingSessions, setLoadingSessions] = useState(true);
    const [revokingSession, setRevokingSession] = useState<string | null>(null);

    // OAuth Connections State
    const [connections, setConnections] = useState<any[]>([]);
    const [loadingConnections, setLoadingConnections] = useState(true);
    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        if (searchParams.get('bind_success') === 'true') {
            toast.success("Account successfully connected");
            // Remove the query param to clean up the URL
            searchParams.delete('bind_success');
            setSearchParams(searchParams, { replace: true });
        } else if (searchParams.get('error')) {
            // Humanize the error message
            let errorMessage = searchParams.get('error') || 'Unknown error';
            if (errorMessage === 'this account is already bound to a google account') {
                errorMessage = 'You have already connected a Google account.';
            } else if (errorMessage === 'this google account is already bound to another user') {
                errorMessage = 'This Google account is already used by another user.';
            } else if (errorMessage === 'user_creation_failed') {
                errorMessage = 'Failed to connect your account. Please try again.';
            }
            toast.error(errorMessage);
            searchParams.delete('error');
            setSearchParams(searchParams, { replace: true });
        }
        
        fetchSessions();
        loadConnections();
    }, []);

    const loadConnections = async () => {
        try {
            setLoadingConnections(true);
            const res = await apiClient.get<{connections: any[]}>('/console/users/me/connections');
            if (res.success && res.data) {
                setConnections(res.data.connections || []);
            }
        } catch (e) {
            console.error("Failed to load connections", e);
        } finally {
            setLoadingConnections(false);
        }
    };

    const handleUnbindConnection = async (provider: string) => {
        try {
            const res = await apiClient.delete<void>(`/console/users/me/connections/${provider}`);
            if (res.success) {
                toast.success(`Successfully unbound ${provider} account`);
                loadConnections(); // Reload list
            } else {
                toast.error(res.error || `Failed to unbind ${provider} account`);
            }
        } catch (e) {
            toast.error("An error occurred while unbinding account");
        }
    };

    const handleBindConnection = (provider: string) => {
        // We must pass the current JWT token so the backend knows *who* is binding this account
        const token = localStorage.getItem('vl_token');
        if (!token) {
            toast.error("You must be logged in to bind an account");
            return;
        }
        // Redirect to OAuth login with action=bind and the token
        window.location.href = `${CONFIG.API_BASE_URL}/auth/${provider}/login?action=bind&token=${token}`;
    };

    const fetchSessions = async () => {
        setLoadingSessions(true);
        try {
            const res = await apiClient.get<ActiveSession[]>('/console/users/me/sessions');
            if (res.data) {
                setSessions(res.data);
            }
        } catch (e) {
            console.error("Failed to load sessions", e);
        } finally {
            setLoadingSessions(false);
        }
    };

    const handleRevokeSession = async (sessionId: string) => {
        setRevokingSession(sessionId);
        try {
            const res = await apiClient.delete<void>(`/console/users/me/sessions/${sessionId}`);
            if (res.success) {
                toast.success("Session revoked successfully");
                setSessions(sessions.filter(s => s.id !== sessionId));
            } else {
                toast.error("Failed to revoke session");
            }
        } catch (e) {
            toast.error("Failed to revoke session");
        } finally {
            setRevokingSession(null);
        }
    };

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordData.new !== passwordData.confirm) {
            toast.error("New passwords do not match");
            return;
        }
        if (passwordData.new.length < 6) {
            toast.error("Password must be at least 6 characters long");
            return;
        }
        setIsUpdatingPassword(true);
        const res = await updatePassword(passwordData.current, passwordData.new);
        setIsUpdatingPassword(false);
        
        if (res.success) {
            toast.success("Password updated successfully");
            setPasswordData({ current: '', new: '', confirm: '' });
            // Refresh user state to update hasPassword flag so unbind check passes
            refreshUser();
        } else {
            toast.error(res.error || "Failed to update password");
        }
    };

    const confirmDeleteAccount = async () => {
        setIsDeleting(true);
        const res = await deleteAccount();
        setIsDeleting(false);
        setShowDeleteConfirm(false);
        
        if (!res.success) {
            if (res.error?.includes('You own organizations')) {
                toast.error(
                    <div className="flex flex-col gap-1">
                        <span className="font-semibold">Cannot delete account</span>
                        <span>{res.error}</span>
                        <Link to="/console/settings" className="text-xs underline mt-1 w-fit hover:text-white">Go to Organization Settings</Link>
                    </div>, 
                    { duration: 6000 }
                );
            } else {
                toast.error(res.error || "Failed to delete account");
            }
        }
    };

    const toggleMfa = () => {
        setMfaEnabled(!mfaEnabled);
        toast.info(mfaEnabled ? "MFA Disabled" : "MFA Enabled");
    };

    if (!user) return null;

    return (
        <div className="space-y-6 animate-fade-in">
            <ConfirmDialog
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={confirmDeleteAccount}
                title={t.console.delete_account}
                message={t.settings.danger_desc}
                confirmText="Yes, Delete Account"
                isDestructive
                isLoading={isDeleting}
                verificationText="DELETE" 
            />

            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.settings?.security_title || 'Security'}</h1>
                <p className="text-slate-500 dark:text-slate-400">{t.settings?.security_desc || 'Manage your password and security settings.'}</p>
            </div>

            <div id="password-section" className="transition-all duration-500 ease-in-out">
                <Card title={t.settings?.change_password || 'Set / Change Password'}>
                    <form onSubmit={handlePasswordUpdate} className="space-y-5">
                        <div className="max-w-md space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1.5">{t.settings?.current_password || 'Current Password'}</label>
                                <Input 
                                    type="password" 
                                    value={passwordData.current}
                                    onChange={(e) => setPasswordData({...passwordData, current: e.target.value})}
                                    placeholder={t.settings?.current_password || "Enter current password"}
                                />
                                <p className="text-xs text-slate-500 mt-1.5">Leave blank if you registered via Google and are setting a password for the first time.</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1.5">{t.settings?.new_password || 'New Password'}</label>
                                <Input 
                                    type="password" 
                                    value={passwordData.new}
                                    onChange={(e) => setPasswordData({...passwordData, new: e.target.value})}
                                    required
                                    placeholder={t.settings?.new_password || "Enter new password"}
                                />
                                <p className="text-xs text-slate-500 mt-1.5">{t.settings?.password_hint || 'Password must be at least 6 characters long.'}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1.5">{t.settings?.confirm_password || 'Confirm New Password'}</label>
                                <Input 
                                    type="password" 
                                    value={passwordData.confirm}
                                    onChange={(e) => setPasswordData({...passwordData, confirm: e.target.value})}
                                    required
                                    placeholder={t.settings?.confirm_password || "Confirm new password"}
                                />
                            </div>
                        </div>
                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                            <Button type="submit" isLoading={isUpdatingPassword}>{t.settings?.update_password || 'Update Password'}</Button>
                        </div>
                    </form>
                </Card>
            </div>

            <Card title="Connected Accounts">
                <div className="space-y-4">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Connect your social accounts to log in faster. You must have at least one login method (password or connected account).
                    </p>
                    
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                        {/* Google Connection */}
                        <div className="p-4 flex items-center justify-between bg-white dark:bg-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-50 dark:bg-slate-900 rounded-lg">
                                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                                    </svg>
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium text-slate-900 dark:text-white">Google</h4>
                                    {connections.find(c => c.provider === 'google') ? (
                                        <p className="text-xs text-slate-500">{connections.find(c => c.provider === 'google').provider_email}</p>
                                    ) : (
                                        <p className="text-xs text-slate-500">Not connected</p>
                                    )}
                                </div>
                            </div>
                            <div>
                                {connections.find(c => c.provider === 'google') ? (
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => {
                                            // Since hasPassword is not on the frontend User type, we just assume if they successfully updated password in this session
                                            // Or we just let the backend handle the final rejection if they somehow bypass this.
                                            // A safer check: let backend validate it, we just provide the warning if it fails.
                                            if (connections.length <= 1) {
                                                const confirmUnbind = window.confirm("Warning: If you haven't set a password, unbinding your only social account will lock you out. Are you sure you have set a password?");
                                                if (!confirmUnbind) {
                                                    const pwdSection = document.getElementById('password-section');
                                                    if (pwdSection) {
                                                        pwdSection.scrollIntoView({ behavior: 'smooth' });
                                                        pwdSection.classList.add('ring-2', 'ring-primary-500', 'ring-offset-2', 'rounded-xl');
                                                        setTimeout(() => pwdSection.classList.remove('ring-2', 'ring-primary-500', 'ring-offset-2', 'rounded-xl'), 2000);
                                                    }
                                                    return;
                                                }
                                            }
                                            handleUnbindConnection('google');
                                        }} 
                                        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                    >
                                        Disconnect
                                    </Button>
                                ) : (
                                    <Button variant="secondary" size="sm" onClick={() => handleBindConnection('google')}>
                                        Connect
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Future GitHub Connection Placeholder */}
                        <div className="p-4 flex items-center justify-between bg-white dark:bg-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-50 dark:bg-slate-900 rounded-lg">
                                    <svg className="w-5 h-5 text-slate-900 dark:text-white" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                        <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium text-slate-900 dark:text-white">GitHub</h4>
                                    <p className="text-xs text-slate-500">Coming soon</p>
                                </div>
                            </div>
                            <div>
                                <Button variant="ghost" size="sm" disabled>
                                    Connect
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>

            <Card>
                <div className="flex items-center justify-between">
                    <div className="flex gap-4">
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600 h-fit">
                            <Smartphone size={24} />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 dark:text-white">{t.settings.mfa_title}</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">{t.settings.mfa_desc}</p>
                        </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={mfaEnabled} onChange={toggleMfa} />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-blue-600"></div>
                    </label>
                </div>
            </Card>

            <Card title={t.settings?.active_sessions || "Active Sessions"}>
                <div className="space-y-4">
                    {loadingSessions ? (
                        <div className="text-sm text-slate-500 text-center py-4">{t.settings?.loading_sessions || 'Loading sessions...'}</div>
                    ) : sessions.length === 0 ? (
                        <div className="text-sm text-slate-500 text-center py-4">{t.settings?.no_sessions || 'No active sessions found.'}</div>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {sessions.map(session => (
                                <div key={session.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                    <div className="flex gap-4">
                                        <div className="mt-1 text-slate-400">
                                            {session.device.toLowerCase().includes('macbook') || session.device.toLowerCase().includes('pc') ? (
                                                <Laptop size={24} />
                                            ) : session.device.toLowerCase().includes('phone') || session.device.toLowerCase().includes('mobile') ? (
                                                <Smartphone size={24} />
                                            ) : (
                                                <Monitor size={24} />
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h4 className="font-medium text-slate-900 dark:text-white">
                                                    {session.device} &middot; {session.browser}
                                                </h4>
                                                {session.is_current && (
                                                    <Badge color="green">{t.settings?.current_device || 'Current'}</Badge>
                                                )}
                                            </div>
                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-500">
                                                <span>{session.os}</span>
                                                <span className="flex items-center gap-1"><Globe size={10} /> {session.ip} ({session.location})</span>
                                                <span>{t.settings?.last_seen || 'Last seen:'} {new Date(session.last_seen).toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    {!session.is_current && (
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 w-full sm:w-auto mt-4 sm:mt-0"
                                            onClick={() => handleRevokeSession(session.id)}
                                            isLoading={revokingSession === session.id}
                                        >
                                            <LogOut size={14} className="mr-2" /> {t.settings?.revoke || 'Revoke'}
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </Card>

            <Card className="border-red-200 dark:border-red-900/50">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                        <h3 className="text-base font-bold text-red-600">{t.console.danger_zone}</h3>
                        <p className="text-sm text-slate-500">{t.settings.danger_desc}</p>
                    </div>
                    <Button 
                        variant="outline" 
                        className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20"
                        onClick={() => setShowDeleteConfirm(true)}
                        isLoading={isDeleting}
                    >
                        {t.console.delete_account}
                    </Button>
                </div>
            </Card>
        </div>
    );
};
