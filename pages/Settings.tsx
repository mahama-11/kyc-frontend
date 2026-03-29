
import React, { useState, useEffect } from 'react';
import { AlertCircle, Building, Shield, Key, FileText, Settings as SettingsIcon, AlertTriangle, Copy, Check, Upload, Globe, Database } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useTheme } from '../App';
import { useToast } from '../components/Toast';
import { TRANSLATIONS } from '../constants';
import { Card, Button, ConfirmDialog, Badge, Input, Switch } from '../components/UI';
import { orgService } from '../services/org';
import { useNavigate } from 'react-router-dom';

type TabId = 'general' | 'security' | 'compliance' | 'advanced';

export const OrgSettings: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const { lang } = useTheme();
    const t = TRANSLATIONS[lang];
    const toast = useToast();
    const navigate = useNavigate();
    
    const [activeTab, setActiveTab] = useState<TabId>('general');
    const [orgData, setOrgData] = useState({ name: '', orgId: '' });
    const [isUpdatingOrg, setIsUpdatingOrg] = useState(false);
    const [isDeletingOrg, setIsDeletingOrg] = useState(false);
    const [showDeleteOrgConfirm, setShowDeleteOrgConfirm] = useState(false);
    const [deleteConfirmText, setDeleteConfirmText] = useState('');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (user) {
            // Find current organization context from user object
            const currentOrg = user.organizations?.find(o => o.id === user.currentOrgId) || user.organization;
            if (currentOrg) {
                setOrgData({ 
                    name: currentOrg.name || '',
                    orgId: currentOrg.id || ''
                });
            }
        }
    }, [user]);

    const isOrgOwner = user?.orgRole === 'owner';

    const handleCopyOrgId = () => {
        navigator.clipboard.writeText(orgData.orgId);
        setCopied(true);
        toast.success('Organization ID copied to clipboard');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleOrgUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        const targetOrgId = user?.currentOrgId || user?.organization?.id;
        if (!targetOrgId) return;
        setIsUpdatingOrg(true);
        const res = await orgService.updateOrganization(targetOrgId, { name: orgData.name });
        setIsUpdatingOrg(false);
        if (res.success) {
            toast.success("Organization updated");
            await refreshUser();
        } else {
            toast.error(res.error || "Failed to update organization");
        }
    };

    const confirmDeleteOrg = async () => {
        const targetOrgId = user?.currentOrgId || user?.organization?.id;
        if (!targetOrgId) return;
        setIsDeletingOrg(true);
        const res = await orgService.deleteOrganization(targetOrgId);
        setIsDeletingOrg(false);
        setShowDeleteOrgConfirm(false);
        if (res.success) {
            toast.success("Organization deleted");
            // Instead of reloading, refresh the user to get the latest organizations list.
            // App.tsx and ConsoleLayout.tsx will handle the redirect to /onboarding if no orgs are left.
            await refreshUser();
        } else {
            toast.error(res.error || "Failed to delete organization");
        }
    };

    if (!user) return null;

    if (!isOrgOwner) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full">
                    <AlertCircle size={32} className="text-slate-400" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Access Denied</h2>
                <p className="text-slate-500 max-w-md">
                    You do not have permission to manage organization settings. Please contact your organization owner.
                </p>
            </div>
        );
    }

    const tabs: { id: TabId; label: string; icon: React.ReactNode; description: string }[] = [
        { id: 'general', label: 'General Info', icon: <Building size={18} />, description: 'Manage organization profile and basic settings.' },
        { id: 'security', label: 'Security & Auth', icon: <Shield size={18} />, description: 'Configure MFA, SSO, and password policies.' },
        { id: 'compliance', label: 'Data & Compliance', icon: <FileText size={18} />, description: 'Data residency and audit log retention.' },
        { id: 'advanced', label: 'Advanced', icon: <SettingsIcon size={18} />, description: 'Danger zone and destructive actions.' }
    ];

    return (
        <div className="space-y-6 animate-fade-in max-w-6xl mx-auto">
            <ConfirmDialog
                isOpen={showDeleteOrgConfirm}
                onClose={() => setShowDeleteOrgConfirm(false)}
                onConfirm={confirmDeleteOrg}
                title="Delete Organization"
                message="Are you sure you want to delete this organization? All data, members, and API keys will be permanently removed. This cannot be undone."
                confirmText="Delete Organization"
                isDestructive
                isLoading={isDeletingOrg}
                verificationText={user.organization?.name || "DELETE"} 
            />

            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Organization Settings</h1>
                <p className="text-slate-500 dark:text-slate-400">Manage your organization's preferences and policies.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-8 items-start">
                {/* Vertical Tabs Navigation */}
                <div className="w-full md:w-64 shrink-0 flex flex-col gap-1">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${
                                activeTab === tab.id
                                    ? 'bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400'
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                            }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content Area */}
                <div className="flex-1 w-full space-y-6 min-w-0">
                    
                    {/* General Info Tab */}
                    {activeTab === 'general' && (
                        <Card title="Organization Profile" description="Basic information about your organization">
                            <form onSubmit={handleOrgUpdate} className="space-y-6">
                                <div className="flex flex-col sm:flex-row gap-6 items-start">
                                    <div className="shrink-0 flex flex-col items-center gap-3">
                                        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-indigo-500/20">
                                            {orgData.name ? orgData.name.charAt(0).toUpperCase() : 'O'}
                                        </div>
                                        <button type="button" className="text-xs font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1.5 opacity-50 cursor-not-allowed" disabled>
                                            <Upload size={14} /> Upload Logo
                                        </button>
                                    </div>
                                    <div className="flex-1 space-y-5 w-full">
                                        <div>
                                            <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">Organization Name</label>
                                            <Input 
                                                value={orgData.name}
                                                onChange={(e) => setOrgData({...orgData, name: e.target.value})}
                                                placeholder="Enter organization name"
                                                className="max-w-md"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">Organization ID</label>
                                            <div className="flex items-center gap-2">
                                                <code className="font-mono bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg text-sm text-slate-600 dark:text-slate-300">
                                                    {orgData.orgId}
                                                </code>
                                                <button
                                                    type="button"
                                                    onClick={handleCopyOrgId}
                                                    className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/10 rounded-md transition-colors"
                                                    title="Copy ID"
                                                >
                                                    {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                                                </button>
                                            </div>
                                            <p className="text-xs text-slate-500 mt-1">Used for API requests and support inquiries.</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
                                    <Button type="submit" isLoading={isUpdatingOrg} disabled={isUpdatingOrg || !orgData.name || orgData.name === user?.organization?.name}>
                                        Save Changes
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    )}

                    {/* Security & Auth Tab */}
                    {activeTab === 'security' && (
                        <div className="space-y-6 animate-fade-in">
                            <Card title="Authentication Policies" description="Manage how members sign in to the organization">
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="text-sm font-medium text-slate-900 dark:text-white">Require Multi-Factor Authentication (MFA)</h4>
                                            <p className="text-sm text-slate-500">Force all members to enable MFA to access this organization.</p>
                                        </div>
                                        <Switch checked={false} onChange={() => { toast.info('Enterprise plan required for org-wide MFA'); }} />
                                    </div>
                                    <div className="border-t border-slate-100 dark:border-slate-800 pt-6 flex items-center justify-between">
                                        <div>
                                            <h4 className="text-sm font-medium text-slate-900 dark:text-white">Single Sign-On (SSO)</h4>
                                            <p className="text-sm text-slate-500">Allow members to authenticate via SAML or OIDC.</p>
                                        </div>
                                        <Button variant="outline" size="sm" onClick={() => { toast.info('Contact sales to enable SSO'); }}>
                                            Configure SSO
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                            <Card title="Session Management" description="Control session lifetimes and inactivity timeouts">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">Session Timeout (Idle)</label>
                                        <select className="w-full max-w-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-primary-500">
                                            <option>15 minutes</option>
                                            <option>30 minutes</option>
                                            <option>1 hour</option>
                                            <option>4 hours</option>
                                            <option>Never</option>
                                        </select>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    )}

                    {/* Compliance Tab */}
                    {activeTab === 'compliance' && (
                        <div className="space-y-6 animate-fade-in">
                            <Card title="Data Residency" description="Select where your organization's data is physically stored">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="border-2 border-primary-500 bg-primary-50/50 dark:bg-primary-500/10 rounded-xl p-4 cursor-pointer relative">
                                        <div className="absolute top-4 right-4 text-primary-500">
                                            <Check size={20} />
                                        </div>
                                        <Globe className="text-primary-500 mb-3" size={24} />
                                        <h4 className="font-medium text-slate-900 dark:text-white">Global (Default)</h4>
                                        <p className="text-sm text-slate-500 mt-1">Data is distributed globally for lowest latency.</p>
                                    </div>
                                    <div className="border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 rounded-xl p-4 cursor-pointer opacity-70" onClick={() => toast.info('Enterprise plan required for custom data residency')}>
                                        <Database className="text-slate-400 mb-3" size={24} />
                                        <h4 className="font-medium text-slate-900 dark:text-white flex items-center gap-2">
                                            EU Only <Badge color="yellow">Enterprise</Badge>
                                        </h4>
                                        <p className="text-sm text-slate-500 mt-1">Strictly store data within European Union regions.</p>
                                    </div>
                                </div>
                            </Card>
                            <Card title="Audit Log Retention" description="How long audit logs are kept before permanent deletion">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-2xl font-bold text-slate-900 dark:text-white">30 Days</div>
                                        <p className="text-sm text-slate-500">Current retention period (Pro Plan)</p>
                                    </div>
                                    <Button variant="outline" size="sm" onClick={() => toast.info('Upgrade to Enterprise for unlimited retention')}>
                                        Upgrade Retention
                                    </Button>
                                </div>
                            </Card>
                        </div>
                    )}

                    {/* Advanced Tab */}
                    {activeTab === 'advanced' && (
                        <div className="space-y-6 animate-fade-in">
                            <Card title="Feature Flags" description="Opt-in to experimental features">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="text-sm font-medium text-slate-900 dark:text-white">Beta: Advanced Analytics</h4>
                                        <p className="text-sm text-slate-500">Enable the new AI-powered usage forecasting dashboard.</p>
                                    </div>
                                    <Switch checked={false} onChange={() => toast.success('Analytics beta enabled')} />
                                </div>
                            </Card>
                            
                            <Card className="border-red-200 dark:border-red-900/50 bg-red-50/30 dark:bg-red-900/10">
                                <div className="space-y-4">
                                    <h3 className="text-base font-bold text-red-600 dark:text-red-500 flex items-center gap-2">
                                        <AlertTriangle size={18} /> Danger Zone
                                    </h3>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                        Deleting an organization is permanent and cannot be undone. All members, keys, and data will be permanently erased immediately.
                                    </p>
                                    <div className="pt-2">
                                        <Button 
                                            variant="danger" 
                                            onClick={() => setShowDeleteOrgConfirm(true)}
                                            isLoading={isDeletingOrg}
                                        >
                                            Delete Organization
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};


