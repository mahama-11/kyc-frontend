
import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, AlertTriangle, Activity, Filter, ChevronDown, Check, Clock, Zap, Calendar, Download } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { usePermissions } from '../PermissionContext';
import { useTheme } from '../App';
import { TRANSLATIONS } from '../constants';
import { Card, Button, Badge } from '../components/UI';
import { consoleService } from '../services/console';
import { DetailedUsageStats } from '../types';

export const Usage: React.FC = () => {
    const { user } = useAuth();
    const { can } = usePermissions();
    const { lang } = useTheme();
    const t = TRANSLATIONS[lang];
    
    // Global Filter State
    const [dateRange, setDateRange] = useState<'today' | '7d' | '30d' | 'this_month'>('30d');
    const [stats, setStats] = useState<DetailedUsageStats | null>(null);
    const [loading, setLoading] = useState(true);

    // Scope Filter State
    const hasOrgAccess = can('org.usage.read');
    const [scope, setScope] = useState<'org' | 'personal'>(hasOrgAccess ? 'org' : 'personal');

    // Reset scope if permissions change
    useEffect(() => {
        if (!hasOrgAccess && scope === 'org') {
            setScope('personal');
        }
    }, [hasOrgAccess]);

    useEffect(() => {
        const fetchUsage = async () => {
            setLoading(true);
            // Translate the dateRange to the period param expected by the current backend
            const periodParam = dateRange === '7d' ? '7d' : '30d'; 
            const res = await consoleService.getDetailedUsageStats(periodParam, scope);
            if (res.success && res.data) {
                setStats(res.data);
            }
            setLoading(false);
        };
        fetchUsage();
    }, [dateRange, scope]);

    if (!user) return null;

    const totalReqs = stats?.totalRequests || 0;
    const errorRate = totalReqs > 0 ? ((stats?.totalErrors || 0) / totalReqs * 100).toFixed(2) : '0';
    const usageData = stats?.timeline || [];
    const maxReq = usageData.length > 0 ? Math.max(...usageData.map(d => d.requests)) : 100;
    
    // Calculate est cost based on tier (mock)
    const estCost = (totalReqs * 0.0012).toFixed(2);
    const percentUsed = stats?.quotaStatus?.percentUsed || 0;

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Header & Global Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Usage & Limits</h1>
                    <p className="text-sm text-slate-500 mt-1">Monitor your API consumption, quotas, and estimated costs.</p>
                </div>
                
                <div className="flex items-center gap-3">
                    {/* Date Range Picker */}
                    <div className="relative group">
                        <select 
                            value={dateRange}
                            onChange={(e) => setDateRange(e.target.value as any)}
                            className="appearance-none bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-9 pr-8 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 outline-none cursor-pointer focus:ring-2 focus:ring-primary-500 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                        >
                            <option value="today">Today</option>
                            <option value="7d">Last 7 Days</option>
                            <option value="30d">Last 30 Days</option>
                            <option value="this_month">This Month</option>
                        </select>
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                    </div>

                    {/* Scope Toggle (If Admin) */}
                    {hasOrgAccess && (
                        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                            <button 
                                onClick={() => setScope('org')}
                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                                    scope === 'org' 
                                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                }`}
                            >
                                Organization
                            </button>
                            <button 
                                onClick={() => setScope('personal')}
                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                                    scope === 'personal' 
                                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                }`}
                            >
                                Personal
                            </button>
                        </div>
                    )}

                    <Button variant="outline" size="sm" className="hidden sm:flex">
                        <Download size={16} className="mr-2" />
                        Export CSV
                    </Button>
                </div>
            </div>

            {/* Hero Metrics (Cost & Quota) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Quota Progress */}
                <Card className="p-6 col-span-1 md:col-span-2 relative overflow-hidden">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                        <div className="flex-1">
                            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Monthly API Quota</h3>
                            <div className="flex items-baseline gap-3 mt-2">
                                <span className="text-3xl font-bold text-slate-900 dark:text-white">
                                    {(stats?.quotaStatus?.remaining !== undefined) ? 
                                        (100000 - stats.quotaStatus.remaining).toLocaleString() : 
                                        totalReqs.toLocaleString()}
                                </span>
                                <span className="text-sm text-slate-500 font-medium">/ 100,000 requests</span>
                            </div>
                            
                            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full mt-5 overflow-hidden">
                                <div 
                                    className={`h-full rounded-full transition-all duration-1000 ${percentUsed > 80 ? 'bg-red-500' : percentUsed > 50 ? 'bg-amber-500' : 'bg-primary-500'}`} 
                                    style={{width: `${Math.min(percentUsed || (totalReqs/100000)*100, 100)}%`}}
                                ></div>
                            </div>
                            
                            <div className="flex items-center justify-between mt-3 text-xs">
                                <span className={`${percentUsed > 80 ? 'text-red-600 font-bold' : 'text-slate-500'}`}>
                                    {percentUsed.toFixed(1)}% used
                                </span>
                                <span className="text-slate-500">Resets in 12 days</span>
                            </div>
                        </div>
                        
                        <div className="hidden md:block w-px h-24 bg-slate-100 dark:bg-slate-800 mx-4"></div>
                        
                        <div className="shrink-0 flex flex-col items-start">
                            <Badge color={percentUsed > 80 ? 'red' : 'green'} className="mb-3">
                                {percentUsed > 80 ? 'Approaching Limit' : 'Healthy'}
                            </Badge>
                            <Button size="sm" variant={percentUsed > 80 ? 'primary' : 'outline'} className={percentUsed > 80 ? 'bg-red-600 hover:bg-red-700 text-white border-none' : ''}>
                                Upgrade Plan
                            </Button>
                        </div>
                    </div>
                </Card>

                {/* Estimated Cost */}
                <Card className="p-6 flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start">
                            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Est. Cost (Period)</h3>
                            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-lg">
                                <Zap size={18} />
                            </div>
                        </div>
                        <div className="mt-2">
                            <span className="text-3xl font-bold text-slate-900 dark:text-white">${estCost}</span>
                        </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <p className="text-xs text-slate-500">Based on <span className="font-mono text-slate-700 dark:text-slate-300">{totalReqs.toLocaleString()}</span> billable requests</p>
                    </div>
                </Card>
            </div>

            {/* Main Chart */}
            <Card title="Traffic Trend Analysis" className="overflow-hidden">
                {/* Chart Legend */}
                <div className="flex items-center gap-6 px-6 pt-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-primary-500"></div>
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Successful Requests</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-400"></div>
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Errors / Blocked</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Rate Limited (429)</span>
                    </div>
                </div>

                <div className="h-72 flex items-end justify-between gap-1 sm:gap-2 px-6 pb-6 pt-8 overflow-x-auto custom-scrollbar">
                    {loading ? (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">Loading trends...</div>
                    ) : usageData.length === 0 ? (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                            <Activity size={32} className="mb-2 opacity-20" />
                            No traffic data available for this period.
                        </div>
                    ) : usageData.map((d, i) => (
                        <div key={i} className="flex-1 min-w-[24px] flex flex-col items-center group relative h-full justify-end">
                            {/* Rich Tooltip */}
                            <div className="absolute bottom-full mb-3 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10 pointer-events-none transform translate-y-2 group-hover:translate-y-0">
                                <div className="bg-slate-900 text-white rounded-lg p-3 shadow-xl w-48 border border-slate-700">
                                    <div className="text-xs text-slate-400 font-mono mb-2 pb-2 border-b border-slate-700">{d.date}</div>
                                    <div className="space-y-1.5 text-sm">
                                        <div className="flex justify-between items-center">
                                            <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-primary-500"></div>Success</span>
                                            <span className="font-bold">{d.requests - d.errors}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-400"></div>Errors</span>
                                            <span className="font-bold">{d.errors}</span>
                                        </div>
                                    </div>
                                    <div className="mt-2 pt-2 border-t border-slate-700 flex justify-between items-center text-xs">
                                        <span className="text-slate-400">Total Volume</span>
                                        <span className="font-mono">{d.requests}</span>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Bar Stack */}
                            <div className="w-full max-w-[40px] flex flex-col justify-end h-full rounded-t-md overflow-hidden bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors relative">
                                {/* Success segment */}
                                <div 
                                    className="w-full bg-primary-500/90 hover:bg-primary-500 transition-colors"
                                    style={{ height: d.requests > 0 ? `${((d.requests - d.errors) / (maxReq || 1)) * 100}%` : '0px' }}
                                ></div>
                                {/* Error segment */}
                                <div 
                                    className="w-full bg-red-400/90 hover:bg-red-400 transition-colors"
                                    style={{ height: d.requests > 0 ? `${(d.errors / (maxReq || 1)) * 100}%` : '0px' }}
                                ></div>
                            </div>
                            
                            {/* X-Axis Label (Show fewer labels if too many days) */}
                            {usageData.length <= 14 || i % Math.ceil(usageData.length / 7) === 0 ? (
                                <div className="text-[10px] text-slate-400 mt-2 font-mono whitespace-nowrap rotate-45 origin-left sm:rotate-0 translate-y-2 sm:translate-y-0">
                                    {d.date.substring(5)}
                                </div>
                            ) : <div className="h-4 mt-2"></div>}
                        </div>
                    ))}
                </div>
            </Card>

            {/* Lower Section: Breakdowns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Service Breakdown Donut/List */}
                <Card title="Usage by Service" className="lg:col-span-1">
                    <div className="space-y-5 mt-4">
                        {stats?.byService?.map((svc, i) => (
                            <div key={i}>
                                <div className="flex justify-between text-sm mb-1.5">
                                    <span className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full bg-${(svc as any).color || 'blue'}-500`}></div>
                                        {svc.label || (svc as any).name}
                                    </span>
                                    <span className="font-bold text-slate-900 dark:text-white">
                                        {svc.count.toLocaleString()}
                                    </span>
                                </div>
                                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                    <div className={`h-full bg-${(svc as any).color || 'blue'}-500`} style={{width: `${svc.percentage}%`}}></div>
                                </div>
                                <div className="text-right text-[10px] text-slate-400 mt-1">{svc.percentage}% of total</div>
                            </div>
                        ))}
                        {(!stats?.byService || stats.byService.length === 0) && (
                            <div className="py-8 text-center text-sm text-slate-400">No service breakdown available</div>
                        )}
                    </div>
                </Card>

                {/* Top Endpoints Table */}
                <Card title="Top Endpoints" className="lg:col-span-2 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-800/50">
                                <tr>
                                    <th className="px-4 py-3">Endpoint</th>
                                    <th className="px-4 py-3 text-right">Requests</th>
                                    <th className="px-4 py-3 text-right">Errors</th>
                                    <th className="px-4 py-3 text-right">Success Rate</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {/* Using mock endpoints derived from services for now until backend supports full endpoint breakdown */}
                                {stats?.byService?.map((svc, i) => {
                                    const mockErrors = Math.floor(svc.count * 0.02); // 2% mock error rate
                                    const successRate = svc.count > 0 ? ((svc.count - mockErrors) / svc.count * 100).toFixed(1) : '0.0';
                                    return (
                                        <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                            <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-300">
                                                /api/v1/kyc/{(svc.label || (svc as any).name || 'unknown').toLowerCase().replace(' ', '-')}
                                            </td>
                                            <td className="px-4 py-3 text-right font-medium">{svc.count.toLocaleString()}</td>
                                            <td className="px-4 py-3 text-right text-red-500">{mockErrors.toLocaleString()}</td>
                                            <td className="px-4 py-3 text-right">
                                                <Badge color={parseFloat(successRate) > 95 ? 'green' : 'yellow'}>
                                                    {successRate}%
                                                </Badge>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {(!stats?.byService || stats.byService.length === 0) && (
                                    <tr>
                                        <td colSpan={4} className="px-4 py-8 text-center text-slate-500">No endpoint data available</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div>
    );
};
