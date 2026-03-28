import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { Button, Input } from '../components/UI';
import { Building, ArrowRight, User } from 'lucide-react';
import { orgService } from '../services/org';
import { useToast } from '../components/Toast';

export const Onboarding: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();
    const toast = useToast();
    const [orgName, setOrgName] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (!user) return null;

    const handleCreateOrg = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!orgName.trim()) return;

        setIsLoading(true);
        try {
            const res = await orgService.createOrganization(orgName);
            if (res.success) {
                toast.success('Organization created successfully!');
                await refreshUser();
                navigate('/console');
            } else {
                toast.error(res.error || 'Failed to create organization');
            }
        } catch (e: any) {
            toast.error(e.message || 'An error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0B1120] flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md animate-fade-in">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm border border-primary-200 dark:border-primary-800/50">
                        <Building size={32} className="text-primary-600 dark:text-primary-400" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">Welcome to your Workspace</h1>
                    <p className="text-slate-600 dark:text-slate-400">
                        You currently don't belong to any organization. Create a new one to get started.
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700/50 p-6 md:p-8 backdrop-blur-sm">
                    <form onSubmit={handleCreateOrg} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                Organization Name
                            </label>
                            <Input
                                value={orgName}
                                onChange={(e) => setOrgName(e.target.value)}
                                placeholder="e.g. Acme Corp"
                                required
                                autoFocus
                                className="w-full text-lg py-3"
                            />
                        </div>
                        <Button 
                            type="submit" 
                            className="w-full py-3 text-base flex justify-center items-center gap-2"
                            isLoading={isLoading}
                        >
                            Create Organization <ArrowRight size={18} />
                        </Button>
                    </form>
                </div>

                <div className="mt-8 text-center">
                    <p className="text-sm text-slate-500 dark:text-slate-500 mb-4">
                        Or manage your personal account settings
                    </p>
                    <div className="flex justify-center gap-4">
                        <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => navigate('/console/account/profile')}
                            className="flex items-center gap-2"
                        >
                            <User size={14} /> Personal Settings
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};