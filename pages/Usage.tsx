
import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, AlertTriangle, Activity, Filter, ChevronDown, Check, Clock, Zap, Calendar, Download, RefreshCw } from 'lucide-react';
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
            const res = await consoleService.getDetailedUsageStats(dateRange, scope);
            if (res.success && res.data) {
                setStats(res.data);
            }
            setLoading(false);
        };
        fetchUsage();
    }, [dateRange, scope]);

    if (!user) return null;

    // Calculate metrics
    const totalReqs = stats?.totalRequests || 0;
    const totalErrors = stats?.totalErrors || 0;
    const quotaLimit = stats?.quotaStatus?.limit || 100000;
    const quotaUsed = stats?.quotaStatus?.used || totalReqs;
    const quotaPercent = Math.min((quotaUsed / quotaLimit) * 100, 100);
    const errorRate = totalReqs > 0 ? (totalErrors / totalReqs * 100).toFixed(2) : '0';
    const usageData = stats?.timeline || [];
    const maxReq = usageData.length > 0 ? Math.max(...usageData.map(d => d.requests)) : 100;
    
    // Cost calculation (assuming $1.20 per 1000 requests after free tier)
    const freeTier = 10000;
    const billableReqs = Math.max(0, quotaUsed - freeTier);
    const estCost = (billableReqs * 0.0012).toFixed(2);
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

            {/* Hero Metrics (Summary Only) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-6">
                    <div className="flex justify-between items-start">
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Total API Calls</h3>
                        <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg">
                            <Activity size={18} />
                        </div>
                    </div>
                    <div className="mt-2">
                        <span className="text-3xl font-bold text-slate-900 dark:text-white">{totalReqs.toLocaleString()}</span>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <p className="text-xs text-slate-500">Global volume in period</p>
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex justify-between items-start">
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Error Rate</h3>
                        <div className="p-2 bg-amber-50 dark:bg-amber-900/20 text-amber-600 rounded-lg">
                            <AlertTriangle size={18} />
                        </div>
                    </div>
                    <div className="mt-2">
                        <span className="text-3xl font-bold text-slate-900 dark:text-white">{errorRate}%</span>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <p className="text-xs text-slate-500"><span className="font-mono text-slate-700 dark:text-slate-300">{totalErrors.toLocaleString()}</span> failed requests</p>
                    </div>
                </Card>
            </div>

            {/* Main Chart */}
            <Card title="Traffic Trend Analysis" className="overflow-visible z-10 relative">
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

                <div className="h-72 flex items-end justify-between gap-1 sm:gap-2 px-6 pb-6 pt-12 overflow-x-visible custom-scrollbar">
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
                            <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-all duration-200 z-50 pointer-events-none transform translate-y-2 group-hover:translate-y-0 w-max" style={{ left: '50%', transform: 'translateX(-50%)' }}>
                                <div className="bg-slate-900 text-white rounded-lg p-3 shadow-xl w-48 border border-slate-700 relative">
                                    {/* Little triangle pointer */}
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-slate-700"></div>
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[2px] border-[3px] border-transparent border-t-slate-900"></div>
                                    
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
                        {stats?.byService?.map((svc: any, i: number) => {
                            // Backend returns ID, Label, Count, Percentage in byItem struct
                            const label = svc.label || svc.id || 'Unknown';
                            const count = svc.count || 0;
                            const percentage = svc.percentage || 0;
                            
                            // Map service names to specific colors for visual consistency
                            const getServiceColor = (name: string) => {
                                const n = name.toLowerCase();
                                if (n.includes('ocr')) return 'blue';
                                if (n.includes('face')) return 'indigo';
                                if (n.includes('liveness')) return 'violet';
                                return 'slate';
                            };
                            const color = getServiceColor(label);

                            return (
                                <div key={i}>
                                    <div className="flex justify-between text-sm mb-1.5">
                                        <span className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2 capitalize">
                                            <div className={`w-2 h-2 rounded-full bg-${color}-500`}></div>
                                            {label}
                                        </span>
                                        <span className="font-bold text-slate-900 dark:text-white">
                                            {count.toLocaleString()}
                                        </span>
                                    </div>
                                    <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div className={`h-full bg-${color}-500`} style={{width: `${percentage}%`}}></div>
                                    </div>
                                    <div className="text-right text-[10px] text-slate-400 mt-1">{percentage}% of total</div>
                                </div>
                            );
                        })}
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
                                {stats?.byEndpoint?.map((svc: any, idx: number) => {
                                    const total = svc.count || 0;
                                    const errors = svc.errors || 0; // Use real errors if backend provides them, otherwise default to 0
                                    const success = Math.max(0, total - errors);
                                    const successRate = total > 0 ? ((success / total) * 100).toFixed(1) : '0.0';
                                    
                                    return (
                                        <tr key={idx} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                            <td className="py-3 px-4 text-sm font-medium text-slate-900 dark:text-white">
                                                {svc.endpoint}
                                            </td>
                                            <td className="py-3 px-4 text-sm text-right text-slate-600 dark:text-slate-300 font-mono">
                                                {total.toLocaleString()}
                                            </td>
                                            <td className="py-3 px-4 text-sm text-right text-red-600 dark:text-red-400 font-mono">
                                                {errors.toLocaleString()}
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                                    Number(successRate) > 95 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 
                                                    Number(successRate) > 80 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 
                                                    'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                }`}>
                                                    {successRate}%
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {(!stats?.byEndpoint || stats.byEndpoint.length === 0) && (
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
