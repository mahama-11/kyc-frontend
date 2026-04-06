import React, { useEffect, useState } from 'react'
import { Ban, CheckCircle, ChevronDown } from 'lucide-react'
import { useI18n } from '../../I18nContext'
import { Card, Badge } from '../../components/UI'
import { adminService } from '../../services/admin'
import { AuditLog } from '../../types'
import { TablePagination } from './components/TablePagination'

export const AuditLogsPage: React.FC = () => {
  const { t } = useI18n()
  const adminText = t.admin
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [actionFilter, setActionFilter] = useState('all')

  const fetchLogs = async () => {
    setLoading(true)
    const res = await adminService.getAuditLogs({ page, limit: 20, action: actionFilter })
    if (res.success && res.data) {
      setLogs(res.data.items || [])
      setTotalPages(res.data.totalPages)
    } else {
      setLogs([])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchLogs()
  }, [page, actionFilter])

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{adminText.audit}</h1>
        <div className="relative">
          <select
            value={actionFilter}
            onChange={(e) => { setActionFilter(e.target.value); setPage(1) }}
            className="appearance-none block bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-3 pr-8 py-1.5 text-sm outline-none cursor-pointer"
          >
            <option value="all">{adminText.all_actions}</option>
            <option value="login">{adminText.audit_login}</option>
            <option value="create_key">{adminText.audit_create_key}</option>
            <option value="update_plan">{adminText.audit_update_plan}</option>
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
        </div>
      </div>
      <Card>
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="px-6 py-3 font-semibold text-slate-500">{adminText.columns.timestamp}</th>
                <th className="px-6 py-3 font-semibold text-slate-500">{adminText.columns.user}</th>
                <th className="px-6 py-3 font-semibold text-slate-500">{adminText.columns.action}</th>
                <th className="px-6 py-3 font-semibold text-slate-500">{adminText.columns.target}</th>
                <th className="px-6 py-3 font-semibold text-slate-500">{adminText.columns.status}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-400">{t.common.loading}</td></tr>
              ) : logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 text-xs text-slate-500 font-mono">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900 dark:text-white">{log.userName}</div>
                    <div className="text-xs text-slate-500">{log.ip}</div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge color="blue">{log.action}</Badge>
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                    {log.target}
                  </td>
                  <td className="px-6 py-4">
                    {log.status === 'success' ? (
                      <CheckCircle size={16} className="text-green-500" />
                    ) : (
                      <Ban size={16} className="text-red-500" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TablePagination currentPage={page} totalPages={totalPages} onPageChange={setPage} isLoading={loading} pageLabel={adminText.page} ofLabel={adminText.of} />
      </Card>
    </div>
  )
}
