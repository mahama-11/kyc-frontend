
import React, { useEffect, useState } from 'react';
import { CreditCard, Download, AlertTriangle, Building, Mail, MapPin, Building2, ExternalLink, Zap, CheckCircle2, Info, FileText } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useTheme } from '../App';
import { TRANSLATIONS } from '../constants';
import { Card, Button, Badge } from '../components/UI';
import { Skeleton } from '../components/Skeleton';
import { Plan, Invoice, UsageSummary } from '../types';
import { orgService } from '../services/org';

export const Billing: React.FC = () => {
    const { user } = useAuth();
    const { lang } = useTheme();
    const t = TRANSLATIONS[lang].billing;
    
    const [billingData, setBillingData] = useState<{ plan: Plan | null, invoices: Invoice[], usageSummary: UsageSummary | null }>({
        plan: null,
        invoices: [],
        usageSummary: null
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBilling = async () => {
            setLoading(true);
            const res = await orgService.getBilling();
            if (res.success && res.data) setBillingData(res.data);
            setLoading(false);
        }
        fetchBilling();
    }, []);
    
    if (!user) return null;

    const { plan, invoices, usageSummary } = billingData;
    const currentUsage = usageSummary?.totalRequests || 0;
    const limit = usageSummary?.limit || plan?.requestsLimit || 100000;
    const usagePercent = usageSummary?.percentUsed || (currentUsage / limit) * 100;
    
    // Calculate next billing date (mocked as end of current month)
    const nextBillingDate = new Date();
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
    nextBillingDate.setDate(1);

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Billing & Plans</h1>
                <p className="text-sm text-slate-500 mt-1">Manage your subscription, payment methods, and billing history.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Current Plan & Limits */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        {loading ? (
                            <div className="space-y-4">
                                <Skeleton height="2rem" width="200px" />
                                <Skeleton height="8px" className="w-full mt-4" />
                            </div>
                        ) : (
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">{plan?.name || 'Professional'} Plan</h3>
                                        <Badge color="green" className="flex items-center gap-1"><CheckCircle2 size={12}/> Active</Badge>
                                    </div>
                                    <p className="text-sm text-slate-500 mb-6">
                                        You are currently on the <span className="font-semibold text-slate-700 dark:text-slate-300">{plan?.name || 'Professional'}</span> tier, billed monthly.
                                    </p>
                                    
                                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                                        <div className="flex justify-between text-sm mb-2">
                                            <span className="font-medium text-slate-700 dark:text-slate-300">Included API Requests</span>
                                            <span className="font-medium text-slate-900 dark:text-white">{currentUsage.toLocaleString()} / {limit.toLocaleString()}</span>
                                        </div>
                                        <div className="h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                            <div 
                                                className={`h-full rounded-full transition-all duration-500 ${usagePercent > 90 ? 'bg-red-500' : 'bg-primary-500'}`}
                                                style={{ width: `${Math.min(usagePercent, 100)}%` }}
                                            ></div>
                                        </div>
                                        <p className="text-xs text-slate-500 mt-3 flex items-start gap-1.5">
                                            <Info size={14} className="shrink-0 mt-0.5" />
                                            <span>Overage is billed at <strong>$0.005</strong> per request beyond your included limit.</span>
                                        </p>
                                    </div>
                                </div>

                                <div className="hidden md:block w-px h-32 bg-slate-100 dark:bg-slate-800 mx-2"></div>

                                <div className="shrink-0 flex flex-col items-start bg-slate-50 dark:bg-transparent p-4 md:p-0 rounded-xl">
                                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Next Payment</p>
                                    <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                                        ${plan?.price || 299}<span className="text-lg text-slate-400 font-normal">.00</span>
                                    </div>
                                    <p className="text-sm text-slate-500 mb-6">due on {nextBillingDate.toLocaleDateString()}</p>
                                    <div className="flex flex-col gap-2 w-full">
                                        <Button variant="primary" className="w-full shadow-md shadow-primary-500/20">Upgrade Plan</Button>
                                        <Button variant="outline" className="w-full text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20">Cancel Subscription</Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </Card>

                    {/* Invoice History */}
                    <Card title="Invoice History" className="overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-800/50">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">Invoice Date</th>
                                        <th className="px-6 py-4 font-semibold">Amount</th>
                                        <th className="px-6 py-4 font-semibold">Status</th>
                                        <th className="px-6 py-4 text-right font-semibold">Receipt</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {loading ? (
                                        <tr><td colSpan={4} className="p-6 text-center text-slate-400">Loading invoices...</td></tr>
                                    ) : invoices.length === 0 ? (
                                        <tr><td colSpan={4} className="p-6 text-center text-slate-500">No invoices found.</td></tr>
                                    ) : (
                                        invoices.map((inv, idx) => (
                                            <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                                                <td className="px-6 py-4 font-medium text-slate-900 dark:text-white flex items-center gap-2">
                                                    <FileText size={16} className="text-slate-400" />
                                                    {new Date(inv.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                                </td>
                                                <td className="px-6 py-4 font-mono">${inv.amount.toFixed(2)}</td>
                                                <td className="px-6 py-4">
                                                    <Badge color={inv.status === 'paid' ? 'green' : inv.status === 'pending' ? 'yellow' : 'red'}>
                                                        {inv.status.toUpperCase()}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button className="text-primary-600 hover:text-primary-700 font-medium flex items-center justify-end gap-1.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Download size={14} /> Download PDF
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>

                {/* Right Column: Payment & Billing Info */}
                <div className="space-y-6">
                    {/* Payment Method */}
                    <Card>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-slate-900 dark:text-white">Payment Method</h3>
                            <button className="text-xs font-medium text-primary-600 hover:text-primary-700">Add New</button>
                        </div>
                        {loading ? <Skeleton height="60px" /> : (
                            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="text-xs bg-white dark:bg-slate-700 shadow-sm px-2 py-1 rounded text-slate-600 hover:text-primary-600">Edit</button>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-8 bg-blue-900 rounded flex items-center justify-center text-white font-bold italic shadow-inner">
                                        VISA
                                    </div>
                                    <div>
                                        <p className="font-mono text-sm text-slate-900 dark:text-white font-medium">•••• •••• •••• 4242</p>
                                        <p className="text-xs text-slate-500 mt-0.5">Expires 12/2025</p>
                                    </div>
                                </div>
                                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center text-xs">
                                    <span className="text-slate-500">Default Card</span>
                                    <CheckCircle2 size={14} className="text-green-500" />
                                </div>
                            </div>
                        )}
                    </Card>

                    {/* Billing Details */}
                    <Card title="Billing Details">
                        <div className="space-y-4 mt-2">
                            <div className="flex items-start gap-3">
                                <Building2 size={16} className="text-slate-400 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-xs font-medium text-slate-500 uppercase">Company Name</p>
                                    <p className="text-sm text-slate-900 dark:text-white font-medium mt-0.5">{user?.organization?.name || 'Acme Corp Inc.'}</p>
                                </div>
                            </div>
                            
                            <div className="flex items-start gap-3">
                                <MapPin size={16} className="text-slate-400 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-xs font-medium text-slate-500 uppercase">Billing Address</p>
                                    <p className="text-sm text-slate-900 dark:text-white mt-0.5">
                                        123 Tech Boulevard, Suite 400<br/>
                                        San Francisco, CA 94105<br/>
                                        United States
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Mail size={16} className="text-slate-400 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-xs font-medium text-slate-500 uppercase">Billing Email</p>
                                    <p className="text-sm text-slate-900 dark:text-white mt-0.5">finance@acmecorp.com</p>
                                    <p className="text-xs text-slate-500 mt-0.5">Invoices will be sent to this address</p>
                                </div>
                            </div>

                            <Button variant="outline" size="sm" className="w-full mt-2">
                                Update Details
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};
