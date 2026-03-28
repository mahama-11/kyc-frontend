import React, { useState, useEffect } from 'react';
import { Smartphone, AlertTriangle, Monitor, Laptop, Globe, LogOut } from 'lucide-react';
import { useAuth } from '../../AuthContext';
import { useToast } from '../../components/Toast';
import { Card, Button, ConfirmDialog, Badge, Input } from '../../components/UI';
import { useTheme } from '../../App';
import { TRANSLATIONS } from '../../constants';
import { apiClient } from '../../lib/api';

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

export const AccountSecurity: React.FC = () => {
    const { user, updatePassword, deleteAccount } = useAuth();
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

    useEffect(() => {
        fetchSessions();
    }, []);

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
            toast.error(res.error || "Failed to delete account");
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

            <Card title={t.settings?.change_password || 'Change Password'}>
                <form onSubmit={handlePasswordUpdate} className="space-y-5">
                    <div className="max-w-md space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1.5">{t.settings?.current_password || 'Current Password'}</label>
                            <Input 
                                type="password" 
                                value={passwordData.current}
                                onChange={(e) => setPasswordData({...passwordData, current: e.target.value})}
                                required
                                placeholder={t.settings?.current_password || "Enter current password"}
                            />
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
