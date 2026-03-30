import React, { useState } from 'react';
import axios from 'axios';
import { CONFIG } from '../../../services/config';
import { QRCodeSVG } from 'qrcode.react';

import { useAuth } from '../../../AuthContext';

export const AttendanceAdminDashboard: React.FC = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [magicLinks, setMagicLinks] = useState<{ token: string, enroll_url: string, punch_url: string } | null>(null);
    const [records, setRecords] = useState<any[]>([]);
    const [error, setError] = useState('');
    
    // Pagination and Filtering states
    const [currentPage, setCurrentPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const recordsPerPage = 10;
    
    const [stats, setStats] = useState({ todays_punches: 0, manual_reviews: 0, total_employees: 0 });

    // Fetch existing magic link on component mount
    React.useEffect(() => {
        if (user && user.currentOrgId) {
            generateMagicLink(false);
            fetchRecords();
            fetchStats();
        }
    }, [user?.currentOrgId]);

    const fetchStats = async () => {
        if (!user?.currentOrgId) return;
        try {
            const res = await axios.get(`${CONFIG.API_BASE_URL}/console/attendance/stats`, {
                params: { org_id: user.currentOrgId },
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            if (res.data.code === 200 && res.data.data) {
                setStats(res.data.data);
            }
        } catch (err) {
            console.error("Failed to fetch stats", err);
        }
    };

    const fetchRecords = async () => {
        if (!user?.currentOrgId) return;
        try {
            const res = await axios.get(`${CONFIG.API_BASE_URL}/console/attendance/records`, {
                params: { org_id: user.currentOrgId },
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            if (res.data.code === 200 && res.data.data) {
                setRecords(res.data.data);
            }
        } catch (err) {
            console.error("Failed to fetch records", err);
        }
    };

    // Filter and Paginate Records
    const filteredRecords = records.filter(r => {
        const matchStatus = statusFilter === 'all' || r.status === statusFilter;
        const matchType = typeFilter === 'all' || r.punch_type === typeFilter;
        return matchStatus && matchType;
    });
    
    const totalPages = Math.ceil(filteredRecords.length / recordsPerPage);
    const paginatedRecords = filteredRecords.slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage);

    const generateMagicLink = async (forceRotate = false) => {
        if (!user || !user.currentOrgId) {
            setError("No organization selected. Please select an organization first.");
            return;
        }

        setLoading(true);
        setError('');
        try {
            // Get the JWT token from the console's main auth context
            const consoleToken = localStorage.getItem('token');
            
            // Use the actual org_id from the AuthContext
            const url = `${CONFIG.API_BASE_URL}/console/attendance/magic-link?org_id=${user.currentOrgId}${forceRotate ? '&rotate=true' : ''}`;
            
            const res = await axios.get(url, {
                headers: {
                    Authorization: `Bearer ${consoleToken}`
                }
            });
            
            // Handle standard backend JSONResponse format
            // Sometimes it returns just {code, data, message}, sometimes it returns {success, data}
            if (res.data.code === 0 || res.data.code === 200 || res.data.success) {
                setMagicLinks(res.data.data);
            } else {
                setError(res.data.message || 'Failed to generate magic link');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Failed to generate link');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-6xl mx-auto animate-fade-in">
            <div className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Attendance Management</h1>
                    <p className="text-slate-500">Manage your company's smart punch-in system and view records.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Magic Link Generation Card */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                                </svg>
                                Company QR Codes
                            </h2>
                            <p className="text-sm text-slate-500 mt-1">Generate dynamic QR codes for your employees to scan at the front desk.</p>
                        </div>
                        
                        <div className="p-6">
                            {error && (
                                <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100 flex items-start gap-2">
                                    <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    <span>{error}</span>
                                </div>
                            )}

                            {!magicLinks ? (
                                <div className="text-center py-8">
                                    <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                        </svg>
                                    </div>
                                    <button 
                                        onClick={() => generateMagicLink(false)}
                                        disabled={loading}
                                        className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                                    >
                                        {loading ? 'Generating...' : 'Generate New Magic Link'}
                                    </button>
                                    <p className="text-xs text-slate-400 mt-3">Links are valid for 30 days for security.</p>
                                </div>
                            ) : (
                                <div className="space-y-6 animate-fade-in">
                                    {/* Punch-in QR */}
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col items-center">
                                        <span className="text-sm font-bold text-slate-700 mb-3">Daily Punch-in QR</span>
                                        <div className="bg-white p-3 rounded-xl shadow-sm mb-3">
                                            <QRCodeSVG value={magicLinks.punch_url} size={160} level="H" includeMargin={false} />
                                        </div>
                                        <div className="w-full flex gap-2">
                                            <button 
                                                onClick={() => {
                                                    const printWindow = window.open('', '', 'height=600,width=800');
                                                    if (printWindow) {
                                                        printWindow.document.write(`
                                                            <html>
                                                                <head>
                                                                    <title>Company Punch-in QR Code</title>
                                                                    <style>
                                                                        body { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; font-family: sans-serif; }
                                                                        h1 { color: #333; margin-bottom: 2rem; }
                                                                        .qr-container { padding: 2rem; border: 2px solid #eee; border-radius: 1rem; }
                                                                    </style>
                                                                </head>
                                                                <body>
                                                                    <h1>Daily Punch-in QR Code</h1>
                                                                    <div class="qr-container">
                                                                        <img src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(magicLinks.punch_url)}" alt="QR Code" />
                                                                    </div>
                                                                    <p style="margin-top: 2rem; color: #666;">Scan this code to punch in/out</p>
                                                                    <script>
                                                                        window.onload = () => { window.print(); }
                                                                    </script>
                                                                </body>
                                                            </html>
                                                        `);
                                                        printWindow.document.close();
                                                    }
                                                }}
                                                className="flex-1 bg-white border border-slate-200 text-slate-600 py-1.5 rounded-lg text-sm font-medium hover:bg-slate-50"
                                            >
                                                Print
                                            </button>
                                            <button 
                                                onClick={() => {
                                                    navigator.clipboard.writeText(magicLinks.punch_url);
                                                    // Use a custom toast instead of alert if available, or a non-blocking UI element
                                                    const btn = document.getElementById('copy-btn');
                                                    if (btn) {
                                                        const originalText = btn.innerText;
                                                        btn.innerText = 'Copied!';
                                                        btn.classList.add('text-green-600', 'border-green-200', 'bg-green-50');
                                                        setTimeout(() => {
                                                            btn.innerText = originalText;
                                                            btn.classList.remove('text-green-600', 'border-green-200', 'bg-green-50');
                                                        }, 2000);
                                                    }
                                                }}
                                                id="copy-btn"
                                                className="flex-1 bg-white border border-slate-200 text-slate-600 py-1.5 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
                                            >
                                                Copy Link
                                            </button>
                                        </div>
                                    </div>

                                    {/* Onboarding QR */}
                                    <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 flex flex-col items-center">
                                        <span className="text-sm font-bold text-emerald-800 mb-3">New Employee Onboarding</span>
                                        <div className="bg-white p-3 rounded-xl shadow-sm mb-3">
                                            <QRCodeSVG value={magicLinks.enroll_url} size={120} level="M" fgColor="#065f46" />
                                        </div>
                                        <button 
                                            onClick={() => window.open(magicLinks.enroll_url, '_blank')}
                                            className="w-full bg-emerald-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
                                        >
                                            Test Onboarding Flow
                                        </button>
                                    </div>

                                    <button 
                                        onClick={() => generateMagicLink(true)}
                                        className="w-full text-sm text-blue-600 font-medium hover:underline text-center"
                                    >
                                        Rotate / Generate New Link
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Dashboard Area */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <div className="text-slate-500 text-sm font-medium mb-1">Today's Punches</div>
                            <div className="text-3xl font-bold text-slate-800">{stats.todays_punches}</div>
                            <div className="text-slate-400 text-sm mt-2 flex items-center gap-1">
                                Punches recorded today
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <div className="text-slate-500 text-sm font-medium mb-1">Manual Reviews</div>
                            <div className="text-3xl font-bold text-slate-800">{stats.manual_reviews}</div>
                            <div className="text-slate-400 text-sm mt-2">Awaiting your approval</div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <div className="text-slate-500 text-sm font-medium mb-1">Total Employees</div>
                            <div className="text-3xl font-bold text-slate-800">{stats.total_employees}</div>
                            <div className="text-blue-500 text-sm mt-2 cursor-pointer hover:underline">Active in directory</div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-bold text-slate-800">Recent Punch Records</h2>
                            <div className="flex gap-4">
                                <select 
                                    className="text-sm border-slate-200 rounded-lg text-slate-600 focus:ring-blue-500 focus:border-blue-500"
                                    value={typeFilter}
                                    onChange={e => { setTypeFilter(e.target.value); setCurrentPage(1); }}
                                >
                                    <option value="all">All Types</option>
                                    <option value="in">Punch In</option>
                                    <option value="out">Punch Out</option>
                                </select>
                                <select 
                                    className="text-sm border-slate-200 rounded-lg text-slate-600 focus:ring-blue-500 focus:border-blue-500"
                                    value={statusFilter}
                                    onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                                >
                                    <option value="all">All Status</option>
                                    <option value="success">Success</option>
                                    <option value="manual_review">Manual Review</option>
                                    <option value="failed">Failed</option>
                                </select>
                                <button className="text-sm text-blue-600 hover:underline font-medium px-2">Export CSV</button>
                            </div>
                        </div>
                        {records.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 text-slate-400 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                                <svg className="w-16 h-16 mb-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                                <p className="font-medium text-slate-500">No records found for today</p>
                                <p className="text-sm mt-1">Data will populate here once employees start using the H5 App.</p>
                            </div>
                        ) : (
                            <>
                                <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="text-slate-500 border-b border-slate-200">
                                        <tr>
                                            <th className="pb-3 font-medium">Employee Name</th>
                                            <th className="pb-3 font-medium">Employee No</th>
                                            <th className="pb-3 font-medium">Time</th>
                                            <th className="pb-3 font-medium">Type</th>
                                            <th className="pb-3 font-medium">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {paginatedRecords.length > 0 ? paginatedRecords.map((r, i) => (
                                            <tr key={i} className="hover:bg-slate-50">
                                                <td className="py-3 text-slate-800 font-bold">{r.employee?.name || 'Unknown'}</td>
                                                <td className="py-3 text-slate-500 font-mono text-xs">{r.employee?.employee_no || r.employee?.id_number || r.employee_id}</td>
                                                <td className="py-3 text-slate-600">{new Date(r.punch_time).toLocaleString()}</td>
                                                <td className="py-3">
                                                    <span className={`px-2 py-1 rounded-md text-xs font-medium ${r.punch_type === 'in' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                                                        {r.punch_type.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td className="py-3">
                                                    <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                                                        r.status === 'success' ? 'bg-emerald-100 text-emerald-700' : 
                                                        r.status === 'manual_review' ? 'bg-amber-100 text-amber-700' :
                                                        'bg-rose-100 text-rose-700'
                                                    }`}>
                                                        {r.status === 'manual_review' ? 'Review Needed' : r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                                                    </span>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={5} className="py-8 text-center text-slate-400">
                                                    No records match the current filters.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            
                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                                    <div className="text-sm text-slate-500">
                                        Showing {(currentPage - 1) * recordsPerPage + 1} to {Math.min(currentPage * recordsPerPage, filteredRecords.length)} of {filteredRecords.length} records
                                    </div>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                            disabled={currentPage === 1}
                                            className="px-3 py-1 border border-slate-200 rounded text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Previous
                                        </button>
                                        <button 
                                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                            disabled={currentPage === totalPages}
                                            className="px-3 py-1 border border-slate-200 rounded text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};