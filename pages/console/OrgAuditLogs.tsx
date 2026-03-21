
import React, { useState, useEffect } from 'react';
import { ChevronDown, FileSpreadsheet, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Info, Key, MonitorSmartphone, X, ExternalLink, Activity, Filter, Search, Calendar, Copy, Check } from 'lucide-react';
import { useTheme } from '../../App';
import { TRANSLATIONS } from '../../constants';
import { AuditLog } from '../../types';
import { Button, Card, Badge } from '../../components/UI';
import { consoleService } from '../../services/console';
import { useToast } from '../../components/Toast';

export const OrgAuditLogs: React.FC = () => {
    const { lang } = useTheme();
    const t = TRANSLATIONS[lang].admin; 
    const toast = useToast();
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [actionFilter, setActionFilter] = useState('all');
    
    // New Advanced Filters
    const [showFilters, setShowFilters] = useState(false);
    const [logIdFilter, setLogIdFilter] = useState('');
    const [userIdFilter, setUserIdFilter] = useState('');
    const [ipFilter, setIpFilter] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const [availableActions, setAvailableActions] = useState<string[]>([]);
    const [isExporting, setIsExporting] = useState(false);
    
    // Drawer state
    const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
    const [copied, setCopied] = useState(false);

    const handleCopyJSON = () => {
        if (!selectedLog) return;
        navigator.clipboard.writeText(JSON.stringify(selectedLog.details || selectedLog, null, 2));
        setCopied(true);
        toast.success('JSON payload copied to clipboard');
        setTimeout(() => setCopied(false), 2000);
    };

    useEffect(() => {
        const fetchActions = async () => {
            try {
                const res = await consoleService.getAuditLogActions();
                if (res.success && res.data) {
                    setAvailableActions(res.data);
                }
            } catch (e) {
                console.error("Failed to load audit actions", e);
            }
        };
        fetchActions();
    }, []);

    const fetchLogs = async () => {
        setLoading(true);
        const res = await consoleService.getOrgAuditLogs({ 
            page, 
            limit: 50, 
            action: actionFilter,
            logId: logIdFilter || undefined,
            userId: userIdFilter || undefined,
            ip: ipFilter || undefined,
            startDate: startDate || undefined,
            endDate: endDate || undefined
        });
        if (res.success && res.data) {
            setLogs(res.data.items || []);
            setTotalPages(res.data.totalPages || 1);
        } else {
            setLogs([]);
        }
        setLoading(false);
    }

    useEffect(() => {
        fetchLogs();
    }, [page, actionFilter]);

    // Handle manual search trigger for text inputs
    const handleSearch = () => {
        setPage(1);
        fetchLogs();
    };

    const clearFilters = () => {
        setLogIdFilter('');
        setUserIdFilter('');
        setIpFilter('');
        setStartDate('');
        setEndDate('');
        setActionFilter('all');
        setPage(1);
        // fetchLogs will be triggered by effect due to actionFilter/page change or manually if needed
        setTimeout(fetchLogs, 0);
    };

    const handleExport = async () => {
        setIsExporting(true);
        try {
            const res = await consoleService.exportOrgAuditLogs({ 
                action: actionFilter !== 'all' ? actionFilter : undefined 
            });
            
            if (res.success && res.data) {
                const url = window.URL.createObjectURL(res.data);
                const a = document.createElement('a');
                a.href = url;
                a.download = `audit_logs_${new Date().toISOString().split('T')[0]}.xlsx`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                a.remove();
            } else {
                alert("Failed to export logs: " + (res.error || "Unknown error"));
            }
        } catch (e) {
            console.error("Export error:", e);
            alert("An error occurred during export.");
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Audit Logs</h1>
                    <p className="text-sm text-slate-500 mt-1">Track security events and sensitive actions within your organization.</p>
                </div>
                
                <div className="flex gap-3">
                    <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setShowFilters(!showFilters)}
                        className={showFilters ? 'bg-slate-100 dark:bg-slate-800 flex items-center gap-2' : 'flex items-center gap-2'}
                    >
                        <Filter size={16} />
                        Filters
                    </Button>
                    <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={handleExport} 
                        isLoading={isExporting}
                        className="flex items-center gap-2"
                    >
                        <FileSpreadsheet size={16} />
                        Export
                    </Button>
                </div>
            </div>

            {/* Advanced Filters Panel */}
            {showFilters && (
                <Card className="p-4 bg-slate-50/50 dark:bg-slate-800/30 border-dashed animate-fade-in mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Action Type</label>
                            <div className="relative">
                                <select 
                                    value={actionFilter}
                                    onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
                                    className="w-full appearance-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-3 pr-8 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                                >
                                    <option value="all">All Actions</option>
                                    {availableActions.map(action => (
                                        <option key={action} value={action}>{action}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Log ID</label>
                            <input 
                                type="text" 
                                placeholder="Exact Log ID"
                                value={logIdFilter}
                                onChange={e => setLogIdFilter(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary-500 font-mono"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">User ID</label>
                            <input 
                                type="text" 
                                placeholder="Actor ID"
                                value={userIdFilter}
                                onChange={e => setUserIdFilter(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">IP Address</label>
                            <input 
                                type="text" 
                                placeholder="e.g. 192.168.1.1"
                                value={ipFilter}
                                onChange={e => setIpFilter(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary-500 font-mono"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Start Date</label>
                            <input 
                                type="date" 
                                value={startDate}
                                onChange={e => setStartDate(e.target.value)}
                                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">End Date</label>
                            <input 
                                type="date" 
                                value={endDate}
                                onChange={e => setEndDate(e.target.value)}
                                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 mt-4">
                        <Button size="sm" variant="outline" onClick={clearFilters}>Clear All</Button>
                        <Button size="sm" onClick={handleSearch} className="flex items-center gap-2">
                            <Search size={14} />
                            Apply Filters
                        </Button>
                    </div>
                </Card>
            )}

            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-slate-800/50">
                            <tr>
                                <th className="px-6 py-3 font-semibold text-slate-500">Log ID / Timestamp</th>
                                <th className="px-6 py-3 font-semibold text-slate-500">Actor</th>
                                <th className="px-6 py-3 font-semibold text-slate-500">Action</th>
                                <th className="px-6 py-3 font-semibold text-slate-500">Target</th>
                                <th className="px-6 py-3 font-semibold text-slate-500">Context</th>
                                <th className="px-6 py-3 font-semibold text-slate-500"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                             {loading ? (
                                <tr><td colSpan={6} className="py-12 text-center text-slate-400">{TRANSLATIONS[lang].common.loading}</td></tr>
                             ) : logs.length === 0 ? (
                                <tr><td colSpan={6} className="py-12 text-center text-slate-500">No audit records found.</td></tr>
                             ) : logs.map(log => {
                                 const isFailed = log.status !== 'success';
                                 return (
                                    <tr 
                                        key={log.id} 
                                        onClick={() => setSelectedLog(log)}
                                        className={`cursor-pointer transition-colors ${
                                            isFailed 
                                                ? 'hover:bg-red-50/50 dark:hover:bg-red-900/10' 
                                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                        }`}
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                {isFailed ? (
                                                    <XCircle size={16} className="text-red-500 shrink-0" />
                                                ) : (
                                                    <CheckCircle2 size={16} className="text-green-500 shrink-0" />
                                                )}
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-mono text-slate-400 mb-0.5">
                                                        {log.id.substring(0, 8)}...
                                                    </span>
                                                    <span className="text-xs text-slate-700 dark:text-slate-300 font-mono">
                                                        {new Date(log.timestamp).toLocaleString()}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-300">
                                                    {log.userName?.charAt(0).toUpperCase() || 'U'}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-slate-900 dark:text-white truncate max-w-[120px]" title={log.userName}>{log.userName}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge color={isFailed ? 'red' : 'blue'}>{log.action}</Badge>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-400 text-xs max-w-xs truncate">
                                            {log.target}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-1.5">
                                                <MonitorSmartphone size={14} className="text-slate-400" />
                                                <span className="text-xs font-mono text-slate-500">{log.ip}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-slate-400 hover:text-primary-600 transition-colors p-1">
                                                <ExternalLink size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                 );
                             })}
                        </tbody>
                    </table>
                </div>
                <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30">
                    <span className="text-xs text-slate-500">
                        Page {page} of {totalPages}
                    </span>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page <= 1 || loading}
                            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <button
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page >= totalPages || loading}
                            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </Card>

            {/* Side Drawer for Details */}
            {selectedLog && (
                <>
                    <div 
                        className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40"
                        onClick={() => setSelectedLog(null)}
                    />
                    <div className="fixed top-0 right-0 h-full w-[500px] bg-white dark:bg-slate-900 shadow-2xl z-50 border-l border-slate-200 dark:border-slate-800 flex flex-col animate-slide-left">
                        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
                            <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                <Activity size={18} className="text-slate-400" />
                                Event Details
                            </h2>
                            <button 
                                onClick={() => setSelectedLog(null)}
                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* Header Info */}
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        {selectedLog.status === 'success' ? (
                                            <Badge color="green">Success</Badge>
                                        ) : (
                                            <Badge color="red">Failed</Badge>
                                        )}
                                        <span className="text-sm text-slate-500 font-mono ml-2">
                                            {new Date(selectedLog.timestamp).toLocaleString()}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2 flex items-center gap-3">
                                        {selectedLog.action}
                                    </h3>
                                    <div className="text-xs font-mono text-slate-400 mt-2 bg-slate-100 dark:bg-slate-800 inline-block px-2 py-1 rounded">
                                        ID: {selectedLog.id}
                                    </div>
                                </div>
                            </div>

                            {/* Actor Info */}
                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Actor</h4>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-lg font-bold text-slate-600 dark:text-slate-300">
                                        {selectedLog.userName?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                    <div>
                                        <div className="font-medium text-slate-900 dark:text-white">{selectedLog.userName}</div>
                                        <div className="text-xs font-mono text-slate-500 mt-0.5">ID: {selectedLog.userId}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Context Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Target Resource</h4>
                                    <div className="text-sm text-slate-900 dark:text-white break-all">
                                        {selectedLog.target || 'N/A'}
                                    </div>
                                </div>
                                <div>
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">IP Address</h4>
                                    <div className="text-sm font-mono text-slate-900 dark:text-white">
                                        {selectedLog.ip}
                                    </div>
                                </div>
                            </div>

                            {/* Metadata JSON */}
                            <div>
                                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center justify-between">
                                    <span>Raw Metadata</span>
                                    <button 
                                        className={`text-xs normal-case font-medium flex items-center gap-1.5 transition-colors ${
                                            copied ? 'text-green-600 dark:text-green-500' : 'text-primary-600 hover:text-primary-700 dark:text-primary-500 dark:hover:text-primary-400'
                                        }`}
                                        onClick={handleCopyJSON}
                                    >
                                        {copied ? (
                                            <>
                                                <Check size={14} />
                                                Copied
                                            </>
                                        ) : (
                                            <>
                                                <Copy size={14} />
                                                Copy JSON
                                            </>
                                        )}
                                    </button>
                                </h4>
                                <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto border border-slate-800 relative group">
                                    <pre className="text-xs font-mono text-green-400">
                                        <code>
                                            {JSON.stringify(selectedLog.details || { 
                                                id: selectedLog.id, 
                                                action: selectedLog.action,
                                                status: selectedLog.status,
                                                message: selectedLog.target
                                            }, null, 2)}
                                        </code>
                                    </pre>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
