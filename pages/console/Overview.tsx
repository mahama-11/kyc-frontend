
import React, { useState, useEffect } from 'react';
import { Activity, AlertTriangle, Key, Filter, ChevronDown, Check, TrendingUp, CreditCard, Code, FileText, ExternalLink, Zap, ShieldCheck, Clock, Download, Shield, Users, Link as LinkIcon, ArrowRight } from 'lucide-react';
import { useAuth } from '../../AuthContext';
import { usePermissions } from '../../PermissionContext';
import { useTheme } from '../../App';
import { useToast } from '../../components/Toast';
import { TRANSLATIONS } from '../../constants';
import { Card, Button, Badge } from '../../components/UI';
import { consoleService } from '../../services/console';
import { oauthService } from '../../services/oauth';
import { apiClient } from '../../lib/api';
import { UsageMetric, OAuthClient, DetailedUsageStats, AuditLog } from '../../types';
import { Link } from 'react-router-dom';

export const Overview: React.FC = () => {
  const { user } = useAuth();
  const { can } = usePermissions();
  const { lang } = useTheme();
  const toast = useToast();
  const t = TRANSLATIONS[lang];

  // RBAC permissions check for widgets
  const canReadOAuth = can('oauth.read');
  const canReadAudit = can('audit.read');
  
  const hasOrgAccess = canReadOAuth; 
  const isOrgAdmin = user?.orgRole === 'owner' || user?.orgRole === 'admin';
  
  const [scope, setScope] = useState<'org' | 'personal'>(isOrgAdmin ? 'org' : 'personal');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [detailedStats, setDetailedStats] = useState<DetailedUsageStats | null>(null);
  const [oauthClients, setOAuthClients] = useState<OAuthClient[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [sysHealth, setSysHealth] = useState(true);
  const [loading, setLoading] = useState(true);

  // Reset scope if role changes
  useEffect(() => {
      if (!isOrgAdmin && scope === 'org') {
          setScope('personal');
      }
  }, [isOrgAdmin]);

  useEffect(() => {
      const loadData = async () => {
          setLoading(true);
          try {
              const fetchPromises: Promise<any>[] = [
                  consoleService.getDetailedUsageStats('30d', scope),
                  apiClient.get('/health')
              ];
              
              if (canReadOAuth) {
                  fetchPromises.push(oauthService.getClients());
              } else {
                  fetchPromises.push(Promise.resolve({ success: true, data: [] }));
              }
              
              if (canReadAudit) {
                  fetchPromises.push(consoleService.getOrgAuditLogs({ limit: 5 }));
              } else {
                  fetchPromises.push(Promise.resolve({ success: true, data: { items: [] } }));
              }

              const [statsRes, healthRes, oauthRes, auditRes] = await Promise.all(fetchPromises);

              if (statsRes.success && statsRes.data) {
                  setDetailedStats(statsRes.data);
              }
              setSysHealth(healthRes.success);

              let filteredOAuth = oauthRes.success && oauthRes.data ? oauthRes.data : [];
              
              if (scope === 'personal') {
                  filteredOAuth = filteredOAuth.filter((c: any) => c.ownerId === user?.id);
              }
              setOAuthClients(filteredOAuth);

              if (auditRes.success && auditRes.data) {
                  setAuditLogs(auditRes.data.items || []);
              }

          } catch (e) {
              console.error("Failed to load dashboard", e);
          } finally {
              setLoading(false);
          }
      }
      loadData();
  }, [scope, user?.id, canReadOAuth, canReadAudit]); 

  if (!user) return null;

  const usageData = detailedStats?.timeline || [];
  const maxReq = usageData.length > 0 ? Math.max(...usageData.map(u => u.requests)) : 100;
  
  const activeOAuthCount = oauthClients.filter(c => c.status === 'active').length;
  
  const errorRate = detailedStats?.totalRequests && detailedStats.totalRequests > 0 
      ? ((detailedStats.totalErrors / detailedStats.totalRequests) * 100).toFixed(2) 
      : '0.00';

  const stats = {
      totalReqs: detailedStats?.totalRequests || 0,
      errorRate,
      activeOAuth: activeOAuthCount
  };

  const isEmptyState = !loading && (detailedStats?.totalRequests || 0) === 0 && oauthClients.length === 0;

  const passRate = detailedStats?.totalRequests && detailedStats.totalRequests > 0
    ? (((detailedStats.totalRequests - detailedStats.totalErrors) / detailedStats.totalRequests) * 100).toFixed(1)
    : '100.0';

  return (
    <div className="space-y-6 animate-fade-in" onClick={() => isFilterOpen && setIsFilterOpen(false)}>
       {/* Header & Filter */}
       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
           <div>
               <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                   {t.console.overview} 
               </h1>
               <p className="text-sm text-slate-500 mt-1">
                   {scope === 'org' 
                       ? `Overview for ${user.organization?.name || 'Organization'}` 
                       : `Personal dashboard for ${user.name}`}
               </p>
           </div>
           
           <div className="relative">
               {hasOrgAccess ? (
                   <>
                       <button 
                           onClick={(e) => { e.stopPropagation(); setIsFilterOpen(!isFilterOpen); }}
                           className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm font-medium text-slate-700 dark:text-slate-200"
                       >
                           <Filter size={16} className="text-slate-400" />
                           <span>{scope === 'org' ? 'All Organization' : 'My Personal Data'}</span>
                           <ChevronDown size={14} className={`text-slate-400 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
                       </button>

                       {isFilterOpen && (
                           <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-100 dark:border-slate-700 z-20 animate-fade-in overflow-hidden">
                               <div className="p-1">
                                   <button onClick={() => setScope('org')} className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors ${scope === 'org' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>
                                       <span>All Organization</span>
                                       {scope === 'org' && <Check size={14} />}
                                   </button>
                                   <button onClick={() => setScope('personal')} className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors ${scope === 'personal' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>
                                       <span>My Personal Data</span>
                                       {scope === 'personal' && <Check size={14} />}
                                   </button>
                               </div>
                           </div>
                       )}
                   </>
               ) : (
                   <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed">
                       <Filter size={16} />
                       <span>My Personal Data</span>
                   </div>
               )}
           </div>
       </div>
       
       {/* Empty State / Onboarding */}
       {isEmptyState && (
           <div className="bg-gradient-to-r from-primary-600 to-blue-600 rounded-2xl p-8 text-white shadow-xl">
               <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                   <div>
                       <h2 className="text-2xl font-bold mb-2">Welcome to Verilocale! 🚀</h2>
                       <p className="text-blue-100 max-w-xl">
                           You haven't made any API requests yet. Get started by creating your first OAuth App and integrating our SDK.
                       </p>
                   </div>
                   <div className="flex gap-3">
                       <Link to="/console/oauth">
                           <Button variant="secondary" className="bg-white text-primary-600 border-none hover:bg-blue-50">Create OAuth App</Button>
                       </Link>
                       <Button variant="outline" className="text-white border-white/30 hover:bg-white/10">Read Docs</Button>
                   </div>
               </div>
           </div>
       )}

       {/* Key Metrics Grid */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard 
              icon={Activity} 
              label="Total Requests (30d)" 
              value={(detailedStats?.totalRequests || 0).toLocaleString()} 
              subValue="API Call Volume"
              color="blue"
              link="/console/usage"
          />
          <MetricCard 
              icon={ShieldCheck} 
              label="Pass Rate (30d)" 
              value={`${passRate}%`} 
              subValue="Global average"
              color="green"
              link="/console/logs"
          />
          <MetricCard 
              icon={Code} 
              label="Active OAuth Apps" 
              value={stats.activeOAuth} 
              subValue={scope === 'org' ? 'Across organization' : 'Owned by you'}
              color="teal"
              link="/console/oauth" 
          />
          <MetricCard 
              icon={AlertTriangle} 
              label="Blocked / Failed (30d)" 
              value={(detailedStats?.totalErrors || 0).toLocaleString()} 
              subValue="Security & validations"
              color="red"
              link="/console/logs" 
          />
       </div>

       {/* Main Content Split */}
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Activity Area */}
          <div className="lg:col-span-2 space-y-6">
              {/* Alert Banner (Conditional) */}
              {(detailedStats?.quotaStatus?.percentUsed || 0) > 80 && (
                  <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex items-start gap-3">
                      <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={20} />
                      <div className="flex-1">
                          <h4 className="text-sm font-bold text-amber-800 dark:text-amber-400">Quota Warning</h4>
                          <p className="text-sm text-amber-700 dark:text-amber-500 mt-1">
                              Your organization has used {detailedStats?.quotaStatus?.percentUsed?.toFixed(1)}% of its monthly API quota. 
                              Consider upgrading your plan to avoid service interruption.
                          </p>
                      </div>
                      <Link to="/console/billing" className="text-sm font-medium text-amber-600 dark:text-amber-400 hover:underline whitespace-nowrap">
                          Upgrade Plan
                      </Link>
                  </div>
              )}

              {/* Current Plan & Quota (Replacing Quick Start) */}
              <Card title="Current Plan & Quota">
                  <div className="flex flex-col md:flex-row gap-6 items-center mt-2">
                      <div className="flex-1 w-full space-y-4">
                          <div className="flex items-center justify-between">
                              <div>
                                  <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-1">Active Plan</p>
                                  <div className="flex items-center gap-2">
                                      <span className="text-2xl font-bold text-slate-900 dark:text-white">Pro Tier</span>
                                      <Badge color="blue" className="text-xs">Active</Badge>
                                  </div>
                              </div>
                              <Button variant="outline" size="sm" onClick={() => toast.info('Redirecting to billing...')}>
                                  Upgrade
                              </Button>
                          </div>
                          
                          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-100 dark:border-slate-700/50">
                              <div className="flex justify-between text-sm mb-3">
                                  <span className="font-medium text-slate-700 dark:text-slate-300">API Requests (This Month)</span>
                                  <span className="text-slate-900 dark:text-white font-semibold">
                                      {detailedStats?.quotaStatus?.used?.toLocaleString() || 0} <span className="text-slate-400 font-normal">/ {detailedStats?.quotaStatus?.limit?.toLocaleString() || '∞'}</span>
                                  </span>
                              </div>
                              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 mb-2 overflow-hidden">
                                  <div 
                                      className={`h-full rounded-full transition-all duration-500 ${(detailedStats?.quotaStatus?.percentUsed || 0) > 80 ? 'bg-red-500' : 'bg-primary-500'}`} 
                                      style={{ width: `${Math.min(detailedStats?.quotaStatus?.percentUsed || 0, 100)}%` }}
                                  />
                              </div>
                              <p className="text-xs text-slate-500 text-right">
                                  {detailedStats?.quotaStatus?.percentUsed?.toFixed(1) || 0}% used. Resets in 12 days.
                              </p>
                          </div>
                      </div>
                  </div>
              </Card>

              {/* Recent Activity (Replacing just OAuth list) */}
              <Card title="Recent Activity">
                  <div className="space-y-4 mt-2">
                      {auditLogs.slice(0, 5).map(log => (
                          <div key={log.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                                  <Activity size={16} className="text-slate-500" />
                              </div>
                              <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                      {log.userName} performed <span className="font-bold">{log.action}</span>
                                  </p>
                                  <div className="flex items-center gap-2 mt-1">
                                      <span className="text-xs text-slate-500 font-mono">{log.target}</span>
                                      <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                                      <span className="text-xs text-slate-500 flex items-center gap-1">
                                          <Clock size={12} />
                                          {new Date(log.timestamp).toLocaleString()}
                                      </span>
                                  </div>
                              </div>
                          </div>
                      ))}
                      {auditLogs.length === 0 && (
                          <div className="text-center py-6 text-sm text-slate-500">No recent activity</div>
                      )}
                  </div>
              </Card>
          </div>

          {/* Sidebar Widgets */}
          <div className="space-y-6">
              {/* Quick Resources */}
              <Card title="Quick Resources">
                  <div className="space-y-2">
                      <a href="#" className="block p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all group">
                          <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded">
                                      <FileText size={18} />
                                  </div>
                                  <div>
                                      <div className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-primary-600">API Documentation</div>
                                      <div className="text-xs text-slate-500">Integration guides & refs</div>
                                  </div>
                              </div>
                              <ExternalLink size={14} className="text-slate-400 group-hover:text-primary-500" />
                          </div>
                      </a>
                      
                      <Link to="/console/credentials" className="block p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all group">
                          <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded">
                                      <Code size={18} />
                                  </div>
                                  <div>
                                      <div className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-primary-600">Developer Tools</div>
                                      <div className="text-xs text-slate-500">Manage keys & webhooks</div>
                                  </div>
                              </div>
                              <ExternalLink size={14} className="text-slate-400 group-hover:text-primary-500" />
                          </div>
                      </Link>
                  </div>
              </Card>
          </div>
       </div>
    </div>
  );
};

// Helper Component for consistent Metric Cards
const MetricCard = ({ icon: Icon, label, value, subValue, color, link }: any) => {
    const colorClasses: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30',
        red: 'bg-red-100 text-red-600 dark:bg-red-900/30',
        green: 'bg-green-100 text-green-600 dark:bg-green-900/30',
        purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30',
        amber: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30',
        teal: 'bg-teal-100 text-teal-600 dark:bg-teal-900/30',
    };

    const CardContent = (
        <div className="flex flex-col justify-between h-full">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-2.5 rounded-lg ${colorClasses[color] || colorClasses.blue}`}>
                    <Icon size={20} />
                </div>
                {link && <ExternalLink size={14} className="text-slate-300 hover:text-slate-500 transition-colors" />}
            </div>
            <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{value}</h3>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
                <p className="text-xs text-slate-400 mt-1">{subValue}</p>
            </div>
        </div>
    );

    if (link) {
        return (
            <Link to={link} className="block h-full">
                <Card className="p-5 h-full hover:shadow-md transition-shadow cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
                    {CardContent}
                </Card>
            </Link>
        );
    }

    return (
        <Card className="p-5 h-full">
            {CardContent}
        </Card>
    );
};