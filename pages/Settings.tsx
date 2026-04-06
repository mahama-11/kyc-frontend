
import React, { useState, useEffect } from 'react';
import { AlertCircle, Building, Shield, Key, FileText, Settings as SettingsIcon, AlertTriangle, Copy, Check, Upload, Globe, Database } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useI18n } from '../I18nContext';
import { useToast } from '../components/Toast';
import { Card, Button, ConfirmDialog, Badge, Input, Switch } from '../components/UI';
import { orgService } from '../services/org';

type TabId = 'general' | 'security' | 'compliance' | 'advanced';

export const OrgSettings: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const { t } = useI18n();
    const settingsText = t.settings;
    const toast = useToast();
    
    const [activeTab, setActiveTab] = useState<TabId>('general');
    const [orgData, setOrgData] = useState({ name: '', orgId: '' });
    const [isUpdatingOrg, setIsUpdatingOrg] = useState(false);
    const [isDeletingOrg, setIsDeletingOrg] = useState(false);
    const [showDeleteOrgConfirm, setShowDeleteOrgConfirm] = useState(false);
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
        toast.success(settingsText.toast_org_id_copied);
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
            toast.success(settingsText.toast_org_updated);
            await refreshUser();
        } else {
            toast.error(res.error || settingsText.toast_org_update_failed);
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
            toast.success(settingsText.toast_org_deleted);
            // Instead of reloading, refresh the user to get the latest organizations list.
            // App.tsx and ConsoleLayout.tsx will handle the redirect to /onboarding if no orgs are left.
            await refreshUser();
        } else {
            toast.error(res.error || settingsText.toast_org_delete_failed);
        }
    };

    if (!user) return null;

    if (!isOrgOwner) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full">
                    <AlertCircle size={32} className="text-slate-400" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{settingsText.access_denied_title}</h2>
                <p className="text-slate-500 max-w-md">
                    {settingsText.access_denied_desc}
                </p>
            </div>
        );
    }

    const tabs: { id: TabId; label: string; icon: React.ReactNode; description: string }[] = [
        { id: 'general', label: settingsText.tab_general, icon: <Building size={18} />, description: settingsText.tab_general_desc },
        { id: 'security', label: settingsText.tab_security, icon: <Shield size={18} />, description: settingsText.tab_security_desc },
        { id: 'compliance', label: settingsText.tab_compliance, icon: <FileText size={18} />, description: settingsText.tab_compliance_desc },
        { id: 'advanced', label: settingsText.tab_advanced, icon: <SettingsIcon size={18} />, description: settingsText.tab_advanced_desc }
    ];

    return (
        <div className="space-y-6 animate-fade-in max-w-6xl mx-auto">
            <ConfirmDialog
                isOpen={showDeleteOrgConfirm}
                onClose={() => setShowDeleteOrgConfirm(false)}
                onConfirm={confirmDeleteOrg}
                title={settingsText.delete_org_title}
                message={settingsText.delete_org_message}
                confirmText={settingsText.delete_org_confirm}
                isDestructive
                isLoading={isDeletingOrg}
                verificationText={user.organization?.name || settingsText.delete_org_verification_fallback} 
            />

            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{settingsText.title}</h1>
                <p className="text-slate-500 dark:text-slate-400">{settingsText.subtitle}</p>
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
                        <Card title={settingsText.org_profile_title} description={settingsText.org_profile_desc}>
                            <form onSubmit={handleOrgUpdate} className="space-y-6">
                                <div className="flex flex-col sm:flex-row gap-6 items-start">
                                    <div className="shrink-0 flex flex-col items-center gap-3">
                                        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-indigo-500/20">
                                            {orgData.name ? orgData.name.charAt(0).toUpperCase() : 'O'}
                                        </div>
                                        <button type="button" className="text-xs font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1.5 opacity-50 cursor-not-allowed" disabled>
                                            <Upload size={14} /> {settingsText.upload_logo}
                                        </button>
                                    </div>
                                    <div className="flex-1 space-y-5 w-full">
                                        <div>
                                            <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">{settingsText.organization_name}</label>
                                            <Input 
                                                value={orgData.name}
                                                onChange={(e) => setOrgData({...orgData, name: e.target.value})}
                                                placeholder={settingsText.organization_name_placeholder}
                                                className="max-w-md"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">{settingsText.organization_id}</label>
                                            <div className="flex items-center gap-2">
                                                <code className="font-mono bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg text-sm text-slate-600 dark:text-slate-300">
                                                    {orgData.orgId}
                                                </code>
                                                <button
                                                    type="button"
                                                    onClick={handleCopyOrgId}
                                                    className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/10 rounded-md transition-colors"
                                                    title={settingsText.copy_id}
                                                >
                                                    {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                                                </button>
                                            </div>
                                            <p className="text-xs text-slate-500 mt-1">{settingsText.organization_id_help}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
                                    <Button type="submit" isLoading={isUpdatingOrg} disabled={isUpdatingOrg || !orgData.name || orgData.name === user?.organization?.name}>
                                        {t.common.save}
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    )}

                    {/* Security & Auth Tab */}
                    {activeTab === 'security' && (
                        <div className="space-y-6 animate-fade-in">
                            <Card title={settingsText.authentication_policies_title} description={settingsText.authentication_policies_desc}>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="text-sm font-medium text-slate-900 dark:text-white">{settingsText.require_mfa_title}</h4>
                                            <p className="text-sm text-slate-500">{settingsText.require_mfa_desc}</p>
                                        </div>
                                        <Switch checked={false} onChange={() => { toast.info(settingsText.require_mfa_toast); }} />
                                    </div>
                                    <div className="border-t border-slate-100 dark:border-slate-800 pt-6 flex items-center justify-between">
                                        <div>
                                            <h4 className="text-sm font-medium text-slate-900 dark:text-white">{settingsText.sso_title}</h4>
                                            <p className="text-sm text-slate-500">{settingsText.sso_desc}</p>
                                        </div>
                                        <Button variant="outline" size="sm" onClick={() => { toast.info(settingsText.sso_toast); }}>
                                            {settingsText.configure_sso}
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                            <Card title={settingsText.session_management_title} description={settingsText.session_management_desc}>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">{settingsText.session_timeout}</label>
                                        <select className="w-full max-w-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-primary-500">
                                            <option>{settingsText.timeout_15_minutes}</option>
                                            <option>{settingsText.timeout_30_minutes}</option>
                                            <option>{settingsText.timeout_1_hour}</option>
                                            <option>{settingsText.timeout_4_hours}</option>
                                            <option>{t.common.never}</option>
                                        </select>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    )}

                    {/* Compliance Tab */}
                    {activeTab === 'compliance' && (
                        <div className="space-y-6 animate-fade-in">
                            <Card title={settingsText.data_residency_title} description={settingsText.data_residency_desc}>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="border-2 border-primary-500 bg-primary-50/50 dark:bg-primary-500/10 rounded-xl p-4 cursor-pointer relative">
                                        <div className="absolute top-4 right-4 text-primary-500">
                                            <Check size={20} />
                                        </div>
                                        <Globe className="text-primary-500 mb-3" size={24} />
                                        <h4 className="font-medium text-slate-900 dark:text-white">{settingsText.global_default}</h4>
                                        <p className="text-sm text-slate-500 mt-1">{settingsText.global_default_desc}</p>
                                    </div>
                                    <div className="border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 rounded-xl p-4 cursor-pointer opacity-70" onClick={() => toast.info(settingsText.data_residency_toast)}>
                                        <Database className="text-slate-400 mb-3" size={24} />
                                        <h4 className="font-medium text-slate-900 dark:text-white flex items-center gap-2">
                                            {settingsText.eu_only} <Badge color="yellow">{settingsText.enterprise_badge}</Badge>
                                        </h4>
                                        <p className="text-sm text-slate-500 mt-1">{settingsText.eu_only_desc}</p>
                                    </div>
                                </div>
                            </Card>
                            <Card title={settingsText.audit_retention_title} description={settingsText.audit_retention_desc}>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-2xl font-bold text-slate-900 dark:text-white">{settingsText.retention_30_days}</div>
                                        <p className="text-sm text-slate-500">{settingsText.retention_current_plan}</p>
                                    </div>
                                    <Button variant="outline" size="sm" onClick={() => toast.info(settingsText.retention_upgrade_toast)}>
                                        {settingsText.upgrade_retention}
                                    </Button>
                                </div>
                            </Card>
                        </div>
                    )}

                    {/* Advanced Tab */}
                    {activeTab === 'advanced' && (
                        <div className="space-y-6 animate-fade-in">
                            <Card title={settingsText.feature_flags_title} description={settingsText.feature_flags_desc}>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="text-sm font-medium text-slate-900 dark:text-white">{settingsText.beta_analytics_title}</h4>
                                        <p className="text-sm text-slate-500">{settingsText.beta_analytics_desc}</p>
                                    </div>
                                    <Switch checked={false} onChange={() => toast.success(settingsText.beta_analytics_toast)} />
                                </div>
                            </Card>
                            
                            <Card className="border-red-200 dark:border-red-900/50 bg-red-50/30 dark:bg-red-900/10">
                                <div className="space-y-4">
                                    <h3 className="text-base font-bold text-red-600 dark:text-red-500 flex items-center gap-2">
                                        <AlertTriangle size={18} /> {settingsText.danger_zone_title}
                                    </h3>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                        {settingsText.danger_zone_desc}
                                    </p>
                                    <div className="pt-2">
                                        <Button 
                                            variant="danger" 
                                            onClick={() => setShowDeleteOrgConfirm(true)}
                                            isLoading={isDeletingOrg}
                                        >
                                            {settingsText.delete_org_confirm}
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
