
import React, { useEffect, useState } from 'react';
import { CreditCard, Download, AlertTriangle, Building, Mail, MapPin, Building2, ExternalLink, Zap, CheckCircle2, Info, FileText } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useI18n } from '../I18nContext';
import { Card, Button, Badge } from '../components/UI';
import { Skeleton } from '../components/Skeleton';
import { Plan, Invoice, UsageSummary } from '../types';
import { orgService } from '../services/org';

export const Billing: React.FC = () => {
    const { user } = useAuth();
    const { t } = useI18n();
    const billingText = t.billing;
    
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

    const { plan, invoices, usageSummary } = billingData || {};
    const currentUsage = usageSummary?.totalRequests || 0;
    const limit = usageSummary?.limit || plan?.requestsLimit || 100000;
    const usagePercent = usageSummary?.percentUsed || (currentUsage / limit) * 100;
    
    // Calculate next billing date (mocked as end of current month)
    const nextBillingDate = new Date();
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
    nextBillingDate.setDate(1);

    const currentPlanName = plan?.name || billingText.professional_name;
    const getInvoiceStatusLabel = (status: string) => {
        switch (status) {
            case 'paid':
                return billingText.status_paid;
            case 'pending':
                return t.common.pending;
            default:
                return billingText.status_failed;
        }
    };

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.console.billing}</h1>
                <p className="text-sm text-slate-500 mt-1">{billingText.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Current Plan & Limits */}
                <div className="lg:col-span-2 space-y-6">
                    <Card title={billingText.current_plan}>
                        {loading ? (
                            <div className="space-y-4">
                                <Skeleton height="2rem" width="200px" />
                                <Skeleton height="8px" className="w-full mt-4" />
                            </div>
                        ) : (
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">{currentPlanName} {billingText.plan_suffix}</h3>
                                        <Badge color="green" className="flex items-center gap-1"><CheckCircle2 size={12}/> {t.common.active}</Badge>
                                    </div>
                                    <p className="text-sm text-slate-500 mb-6">
                                        {billingText.current_tier_prefix} <span className="font-semibold text-slate-700 dark:text-slate-300">{currentPlanName}</span> {billingText.current_tier_suffix}
                                    </p>
                                    
                                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-700 space-y-4">
                                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">{billingText.included_api_quotas}</h4>
                                        {/* Legacy single quota fallback or new multi-quota map */}
                                        {billingData?.usageSummary?.quotas && billingData.usageSummary.quotas.length > 0 ? (
                                            billingData.usageSummary.quotas.map((quota: any, idx: number) => (
                                                <div key={idx}>
                                                    <div className="flex justify-between text-sm mb-2">
                                                    <span className="font-medium text-slate-700 dark:text-slate-300 capitalize">{quota.serviceType} {billingText.api_requests_suffix}</span>
                                                        <span className="font-medium text-slate-900 dark:text-white">{quota.used.toLocaleString()} / {quota.limit.toLocaleString()}</span>
                                                    </div>
                                                    <div className="h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                                        <div 
                                                            className={`h-full rounded-full transition-all duration-500 ${quota.percentUsed > 90 ? 'bg-red-500' : 'bg-primary-500'}`}
                                                            style={{ width: `${Math.min(quota.percentUsed, 100)}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div>
                                                <div className="flex justify-between text-sm mb-2">
                                                    <span className="font-medium text-slate-700 dark:text-slate-300">{billingText.global_api_requests}</span>
                                                    <span className="font-medium text-slate-900 dark:text-white">{currentUsage.toLocaleString()} / {limit.toLocaleString()}</span>
                                                </div>
                                                <div className="h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                                    <div 
                                                        className={`h-full rounded-full transition-all duration-500 ${usagePercent > 90 ? 'bg-red-500' : 'bg-primary-500'}`}
                                                        style={{ width: `${Math.min(usagePercent, 100)}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        )}
                                        <p className="text-xs text-slate-500 mt-3 flex items-start gap-1.5 border-t border-slate-200 dark:border-slate-700 pt-3">
                                            <Info size={14} className="shrink-0 mt-0.5" />
                                            <span>{billingText.overage_notice}</span>
                                        </p>
                                    </div>
                                </div>

                                <div className="hidden md:block w-px h-32 bg-slate-100 dark:bg-slate-800 mx-2"></div>

                                <div className="shrink-0 flex flex-col items-start bg-slate-50 dark:bg-transparent p-4 md:p-0 rounded-xl">
                                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">{billingText.next_payment}</p>
                                    <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                                        ${plan?.price || 299}<span className="text-lg text-slate-400 font-normal">.00</span>
                                    </div>
                                    <p className="text-sm text-slate-500 mb-6">{billingText.due_on} {nextBillingDate.toLocaleDateString()}</p>
                                    <div className="flex flex-col gap-2 w-full">
                                        <Button variant="primary" className="w-full shadow-md shadow-primary-500/20">{billingText.upgrade}</Button>
                                        <Button variant="outline" className="w-full text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20">{billingText.cancel_sub}</Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </Card>

                    {/* Invoice History */}
                    <Card title={billingText.invoices} className="overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-800/50">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">{billingText.invoice_date}</th>
                                        <th className="px-6 py-4 font-semibold">{billingText.amount}</th>
                                        <th className="px-6 py-4 font-semibold">{t.common.status}</th>
                                        <th className="px-6 py-4 text-right font-semibold">{billingText.receipt}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {loading ? (
                                        <tr><td colSpan={4} className="p-6 text-center text-slate-400">{billingText.loading_invoices}</td></tr>
                                    ) : (!invoices || invoices.length === 0) ? (
                                        <tr><td colSpan={4} className="p-6 text-center text-slate-500">{billingText.no_invoices}</td></tr>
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
                                                        {getInvoiceStatusLabel(inv.status)}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button className="text-primary-600 hover:text-primary-700 font-medium flex items-center justify-end gap-1.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Download size={14} /> {billingText.download_pdf}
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

                {/* Right Column: Plans */}
                <div className="space-y-6">
                    <Card title={billingText.available_plans_title} description={billingText.available_plans_desc}>
                        <div className="space-y-4 mt-2">
                            {/* Starter Plan */}
                            <div className={`p-4 rounded-xl border-2 transition-all ${plan?.id === 'starter' ? 'border-primary-500 bg-primary-50/30 dark:bg-primary-900/10' : 'border-slate-200 dark:border-slate-700'}`}>
                                <div className="flex justify-between items-center mb-2">
                                    <h4 className="font-bold text-slate-900 dark:text-white">{billingText.starter_name}</h4>
                                    <span className="text-sm font-semibold text-slate-900 dark:text-white">$0/mo</span>
                                </div>
                                <p className="text-xs text-slate-500 mb-4">{billingText.starter_desc}</p>
                                <Button 
                                    size="sm" 
                                    variant={plan?.id === 'starter' ? 'outline' : 'primary'} 
                                    className="w-full"
                                    disabled={plan?.id === 'starter'}
                                >
                                    {plan?.id === 'starter' ? billingText.current_plan_cta : billingText.downgrade_to_starter}
                                </Button>
                            </div>

                            {/* Growth Plan */}
                            <div className={`p-4 rounded-xl border-2 transition-all ${plan?.id === 'growth' ? 'border-primary-500 bg-primary-50/30 dark:bg-primary-900/10' : 'border-slate-200 dark:border-slate-700'}`}>
                                <div className="flex justify-between items-center mb-2">
                                    <h4 className="font-bold text-slate-900 dark:text-white">{billingText.growth_name}</h4>
                                    <span className="text-sm font-semibold text-slate-900 dark:text-white">$299/mo</span>
                                </div>
                                <p className="text-xs text-slate-500 mb-4">{billingText.growth_desc}</p>
                                <Button 
                                    size="sm" 
                                    variant={plan?.id === 'growth' ? 'outline' : 'primary'} 
                                    className="w-full"
                                    disabled={plan?.id === 'growth'}
                                >
                                    {plan?.id === 'growth' ? billingText.current_plan_cta : (plan?.id === 'scale' ? billingText.downgrade_to_growth : billingText.upgrade_to_growth)}
                                </Button>
                            </div>

                            {/* Scale Plan */}
                            <div className={`p-4 rounded-xl border-2 transition-all ${plan?.id === 'scale' ? 'border-primary-500 bg-primary-50/30 dark:bg-primary-900/10' : 'border-slate-200 dark:border-slate-700'}`}>
                                <div className="flex justify-between items-center mb-2">
                                    <h4 className="font-bold text-slate-900 dark:text-white">{billingText.scale_name}</h4>
                                    <span className="text-sm font-semibold text-slate-900 dark:text-white">$999/mo</span>
                                </div>
                                <p className="text-xs text-slate-500 mb-4">{billingText.scale_desc}</p>
                                <Button 
                                    size="sm" 
                                    variant={plan?.id === 'scale' ? 'outline' : 'primary'} 
                                    className="w-full"
                                    disabled={plan?.id === 'scale'}
                                >
                                    {plan?.id === 'scale' ? billingText.current_plan_cta : billingText.upgrade_to_scale}
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};
