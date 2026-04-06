import React, { useEffect, useState } from 'react'
import { Activity, ShieldAlert, Users } from 'lucide-react'
import { useI18n } from '../../I18nContext'
import { Card, Button } from '../../components/UI'
import { adminService } from '../../services/admin'
import { AdminStats } from '../../types'

export const DashboardPage: React.FC = () => {
  const { t } = useI18n()
  const adminText = t.admin
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await adminService.getStats()
        if (res.success && res.data) {
          setStats(res.data)
        }
      } catch (e) {
        console.error('Failed to load stats', e)
      } finally {
        setLoading(false)
      }
    }
    loadStats()
  }, [])

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{adminText.dashboard}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg">
              <Users size={20} />
            </div>
            <span className="text-xs font-bold text-green-500">+12%</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{adminText.total_users}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {loading ? '...' : (stats?.totalUsers?.toLocaleString() ?? 0)}
          </p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-lg">
              <Activity size={20} />
            </div>
            <span className="text-xs font-bold text-green-500">+5%</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{adminText.dashboard_requests_24h}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {loading ? '...' : (stats?.totalRequests?.toLocaleString() ?? 0)}
          </p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 rounded-lg">
              <ShieldAlert size={20} />
            </div>
            <span className="text-xs font-bold text-slate-400">{adminText.dashboard_stable}</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{adminText.active_keys}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {loading ? '...' : (stats?.activeKeys?.toLocaleString() ?? 0)}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title={adminText.quick_actions}>
          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" className="justify-start">{adminText.action_add_org}</Button>
            <Button variant="outline" className="justify-start">{adminText.action_review_kyc}</Button>
            <Button variant="outline" className="justify-start">{adminText.action_export_audit}</Button>
            <Button variant="outline" className="justify-start text-red-500 border-red-200">{adminText.action_system_maintenance}</Button>
          </div>
        </Card>

        <Card title={adminText.system_logs}>
          <div className="space-y-3 h-48 overflow-y-auto pr-2 custom-scrollbar">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="text-xs font-mono p-2 rounded bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex justify-between">
                <span className="text-blue-600 dark:text-blue-400">[INFO] Service.OCR</span>
                <span className="text-slate-500">{adminText.processed_request} {Math.random().toString(36).substr(2, 6)} {adminText.in_label} {Math.floor(Math.random() * 500)}ms</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
