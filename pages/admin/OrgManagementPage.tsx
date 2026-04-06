import React, { useEffect, useState } from 'react'
import { AlertTriangle, ChevronDown, CreditCard, Database, Plus, RefreshCw, Settings } from 'lucide-react'
import { useI18n } from '../../I18nContext'
import { Badge, Button, Card, ConfirmDialog, Modal } from '../../components/UI'
import { adminService } from '../../services/admin'
import { Organization, OrgQuota, Plan, QuotaItem } from '../../types'
import { SortHeader } from './components/SortHeader'
import { TablePagination } from './components/TablePagination'

export const OrgManagementPage: React.FC = () => {
  const { t } = useI18n()
  const adminText = t.admin
  const [orgs, setOrgs] = useState<Organization[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [sortBy, setSortBy] = useState('created_at')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null)
  const [quotaAdjustment, setQuotaAdjustment] = useState(0)
  const [adjustService, setAdjustService] = useState('ocr')
  const [selectedPlanId, setSelectedPlanId] = useState('')
  const [fetchingQuotas, setFetchingQuotas] = useState(false)
  const [currentQuotas, setCurrentQuotas] = useState<OrgQuota | null>(null)
  const [showPlanConfirm, setShowPlanConfirm] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const fetchOrgs = async () => {
    setLoading(true)
    const res = await adminService.getOrganizations({ page, limit: 10, sortBy, sortOrder })
    if (res.success && res.data) {
      setOrgs(res.data.items)
      setTotalPages(res.data.totalPages)
    }
    setLoading(false)
  }

  const fetchPlans = async () => {
    const res = await adminService.getPlans()
    if (res.success && res.data) {
      setPlans(res.data.filter((p) => p.isActive))
    }
  }

  const openQuotaModal = async (org: Organization) => {
    setSelectedOrg(org)
    setSelectedPlanId(org.plan.id)
    setFetchingQuotas(true)
    try {
      const res = await adminService.getOrgQuotas(org.id)
      if (res.success && res.data) {
        setCurrentQuotas(res.data)
      } else {
        setCurrentQuotas(org.quotas || {})
      }
    } catch (e) {
      console.error('Failed to fetch quotas', e)
      setCurrentQuotas(org.quotas || {})
    } finally {
      setFetchingQuotas(false)
    }
  }

  useEffect(() => {
    fetchOrgs()
    fetchPlans()
  }, [page, sortBy, sortOrder])

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('asc')
    }
  }

  const handleSaveClick = () => {
    if (!selectedOrg) return
    if (selectedPlanId !== selectedOrg.plan.id) {
      setShowPlanConfirm(true)
    } else {
      executeSave()
    }
  }

  const executeSave = async () => {
    if (!selectedOrg) return
    setIsSaving(true)
    try {
      if (selectedPlanId !== selectedOrg.plan.id) {
        await adminService.updateOrgPlan(selectedOrg.id, selectedPlanId)
      }
      if (quotaAdjustment !== 0) {
        await adminService.adjustOrgQuota(selectedOrg.id, adjustService, quotaAdjustment)
      }
      setSelectedOrg(null)
      setQuotaAdjustment(0)
      setCurrentQuotas(null)
      setShowPlanConfirm(false)
      fetchOrgs()
    } catch (e) {
      console.error('Failed to save organization updates', e)
      alert(adminText.org_save_failed)
    } finally {
      setIsSaving(false)
    }
  }

  const serviceOptions = currentQuotas
    ? Array.from(new Set([...Object.keys(currentQuotas), 'ocr', 'face', 'liveness']))
    : ['ocr', 'face', 'liveness']

  const targetPlanName = plans.find((p) => p.id === selectedPlanId)?.name || adminText.new_plan

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{adminText.org_management}</h1>

      <Modal
        isOpen={!!selectedOrg}
        onClose={() => setSelectedOrg(null)}
        title={`${adminText.manage_organization}: ${selectedOrg?.name}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setSelectedOrg(null)}>{t.common.cancel}</Button>
            <Button onClick={handleSaveClick} isLoading={isSaving}>{t.common.save}</Button>
          </>
        }
      >
        <div className="space-y-6">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 mb-3 text-slate-800 dark:text-slate-200">
              <CreditCard size={16} />
              <span className="font-semibold text-sm">{adminText.subscription_plan}</span>
            </div>
            <div className="relative">
              <select
                className="appearance-none block w-full border rounded-lg px-3 py-2 bg-white dark:bg-slate-900 dark:border-slate-600 text-sm focus:ring-2 focus:ring-primary-500 outline-none pr-10 transition-shadow cursor-pointer"
                value={selectedPlanId}
                onChange={(e) => setSelectedPlanId(e.target.value)}
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} - ${p.price}</option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <ChevronDown size={16} />
              </div>
            </div>
            {selectedPlanId !== selectedOrg?.plan.id && (
              <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                <AlertTriangle size={12} />
                {adminText.plan_change_resets_quotas}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3 text-slate-800 dark:text-slate-200">
              <Database size={16} />
              <span className="font-semibold text-sm">{adminText.current_consumption}</span>
            </div>
            {fetchingQuotas ? (
              <div className="text-center py-4 text-slate-400 flex items-center justify-center gap-2">
                <RefreshCw className="animate-spin" size={16} /> {adminText.loading_quotas}
              </div>
            ) : (
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 font-semibold">
                    <tr>
                      <th className="p-3 border-r border-slate-200 dark:border-slate-700">{adminText.service}</th>
                      <th className="p-3 border-r border-slate-200 dark:border-slate-700">{adminText.limit}</th>
                      <th className="p-3 border-r border-slate-200 dark:border-slate-700">{adminText.used}</th>
                      <th className="p-3">{adminText.remaining}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {currentQuotas && Object.entries(currentQuotas).length > 0 ? (
                      Object.entries(currentQuotas).map(([key, q]) => {
                        const quota = q as QuotaItem
                        return (
                          <tr key={key} className="bg-white dark:bg-slate-900">
                            <td className="p-3 font-bold uppercase text-slate-700 dark:text-slate-300 border-r border-slate-100 dark:border-slate-700">{key}</td>
                            <td className="p-3 border-r border-slate-100 dark:border-slate-700 font-mono">{quota?.limit?.toLocaleString() ?? 0}</td>
                            <td className="p-3 border-r border-slate-100 dark:border-slate-700 text-slate-500 font-mono">{quota?.used?.toLocaleString() ?? 0}</td>
                            <td className={`p-3 font-bold font-mono ${(quota?.remaining || 0) < 100 ? 'text-red-500' : 'text-green-600'}`}>{quota?.remaining?.toLocaleString() ?? 0}</td>
                          </tr>
                        )
                      })
                    ) : (
                      <tr><td colSpan={4} className="p-4 text-center text-slate-400">{adminText.no_active_quotas}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
            <p className="text-sm font-semibold mb-3 text-slate-700 dark:text-slate-300">{adminText.manual_quota_adjustment}</p>
            <p className="text-xs text-slate-500 mb-4">
              {adminText.manual_quota_adjustment_desc}
              <br />{adminText.manual_quota_example}
            </p>
            <div className="flex gap-4">
              <div className="relative w-1/3">
                <select
                  className="appearance-none block w-full border rounded-lg px-3 py-2 bg-white dark:bg-slate-900 dark:border-slate-600 text-sm focus:ring-2 focus:ring-primary-500 outline-none pr-8 cursor-pointer"
                  value={adjustService}
                  onChange={(e) => setAdjustService(e.target.value)}
                >
                  {serviceOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt.toUpperCase()}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
              </div>
              <div className="flex-1 relative">
                <input
                  type="number"
                  placeholder={adminText.amount_placeholder}
                  className="border rounded-lg px-3 py-2 w-full bg-white dark:bg-slate-900 dark:border-slate-600 text-sm focus:ring-2 focus:ring-primary-500 outline-none pr-20"
                  value={quotaAdjustment}
                  onChange={(e) => setQuotaAdjustment(Number(e.target.value))}
                />
                <div className="absolute right-1 top-1 flex gap-1">
                  <button onClick={() => setQuotaAdjustment(quotaAdjustment + 100)} className="px-1.5 py-1 text-xs bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 rounded text-slate-500 font-medium">+100</button>
                  <button onClick={() => setQuotaAdjustment(quotaAdjustment + 1000)} className="px-1.5 py-1 text-xs bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 rounded text-slate-500 font-medium">+1K</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={showPlanConfirm}
        onClose={() => setShowPlanConfirm(false)}
        onConfirm={executeSave}
        title={adminText.confirm_plan_change}
        message={
          <div className="space-y-2">
            <p>{adminText.change_plan_to} <strong>{targetPlanName}</strong>?</p>
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-200 text-xs rounded border border-yellow-200 dark:border-yellow-900/50 flex gap-2">
              <AlertTriangle size={16} className="shrink-0" />
              <span>{adminText.plan_change_warning}</span>
            </div>
          </div>
        }
        confirmText={adminText.confirm_change_plan}
        isLoading={isSaving}
      />

      <Card>
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <SortHeader label={adminText.columns.org} field="name" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                <th className="px-6 py-3 font-semibold text-slate-500">{adminText.columns.plan}</th>
                <SortHeader label={adminText.columns.usage} field="totalUsage" currentSort={sortBy} currentOrder={sortOrder} onSort={handleSort} />
                <th className="px-6 py-3 font-semibold text-slate-500 text-right">{adminText.quota}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-400">{t.common.loading}</td></tr>
              ) : orgs.map((org) => (
                <tr key={org.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900 dark:text-white">{org.name}</div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge color={org.plan.id === 'scale' ? 'red' : org.plan.id === 'growth' ? 'blue' : 'green'}>{org.plan.name}</Badge>
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-600 dark:text-slate-400">
                    {org.usageSummary?.totalRequests?.toLocaleString() || 0}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button size="sm" variant="outline" onClick={() => openQuotaModal(org)}><Settings size={14} className="mr-1" /> {adminText.manage}</Button>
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
