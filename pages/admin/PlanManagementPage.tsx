import React, { useEffect, useState } from 'react'
import { ChevronDown, Edit3, Plus, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react'
import { useI18n } from '../../I18nContext'
import { Badge, Button, Card, Modal } from '../../components/UI'
import { adminService } from '../../services/admin'
import { Plan } from '../../types'

export const PlanManagementPage: React.FC = () => {
  const { t } = useI18n()
  const adminText = t.admin
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  const fetchPlans = async () => {
    setLoading(true)
    const res = await adminService.getPlans()
    if (res.success && res.data) setPlans(res.data)
    setLoading(false)
  }

  useEffect(() => {
    fetchPlans()
  }, [])

  const handleCreate = () => {
    setEditingPlan({
      id: '',
      name: '',
      price: 0,
      currency: 'USD',
      requestsLimit: 0,
      features: {},
      quotaConfig: {
        ocr: { limit: 1000, period: 'monthly' },
        face: { limit: 1000, period: 'monthly' },
      },
      isActive: true,
    } as Plan)
    setIsCreating(true)
  }

  const handleSave = async () => {
    if (!editingPlan || !editingPlan.name || !editingPlan.id) return
    if (isCreating) {
      await adminService.createPlan(editingPlan)
    } else {
      await adminService.updatePlan(editingPlan.id, editingPlan)
    }
    setEditingPlan(null)
    setIsCreating(false)
    fetchPlans()
  }

  const handleDelete = async (planId: string) => {
    if (confirm(adminText.plan_delete_confirm)) {
      await adminService.deletePlan(planId)
      fetchPlans()
    }
  }

  const togglePlanStatus = async (plan: Plan) => {
    await adminService.updatePlan(plan.id, { isActive: !plan.isActive })
    fetchPlans()
  }

  const updateQuotaConfig = (service: string, field: 'limit' | 'period', value: number | string) => {
    if (!editingPlan) return
    setEditingPlan({
      ...editingPlan,
      quotaConfig: {
        ...editingPlan.quotaConfig,
        [service]: {
          ...editingPlan.quotaConfig?.[service],
          [field]: value,
        },
      },
    } as Plan)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{adminText.plans}</h1>
        <Button onClick={handleCreate} size="sm">
          <Plus size={16} className="mr-2" /> {adminText.create_plan}
        </Button>
      </div>

      <Modal
        isOpen={!!editingPlan}
        onClose={() => { setEditingPlan(null); setIsCreating(false) }}
        title={isCreating ? adminText.create_new_plan : adminText.edit_plan}
        footer={
          <>
            <Button variant="outline" onClick={() => { setEditingPlan(null); setIsCreating(false) }}>{t.common.cancel}</Button>
            <Button onClick={handleSave}>{t.common.save}</Button>
          </>
        }
      >
        {editingPlan && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{adminText.plan_id}</label>
                <input
                  className="w-full border rounded p-2 bg-transparent dark:border-slate-600 disabled:opacity-50"
                  value={editingPlan.id}
                  onChange={(e) => setEditingPlan({ ...editingPlan, id: e.target.value })}
                  disabled={!isCreating}
                  placeholder={adminText.plan_id_placeholder}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{adminText.plan_name}</label>
                <input className="w-full border rounded p-2 bg-transparent dark:border-slate-600" value={editingPlan.name} onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{adminText.plan_price} ({editingPlan.currency || 'USD'})</label>
                <input type="number" className="w-full border rounded p-2 bg-transparent dark:border-slate-600" value={editingPlan.price} onChange={(e) => setEditingPlan({ ...editingPlan, price: Number(e.target.value) })} />
              </div>
              <div className="flex items-center pt-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPlan.isActive}
                    onChange={(e) => setEditingPlan({ ...editingPlan, isActive: e.target.checked })}
                    className="rounded border-slate-300 dark:border-slate-600 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm">{adminText.is_active}</span>
                </label>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-3 border-b pb-1 dark:border-slate-700">
                <h4 className="text-sm font-bold">{adminText.quota_configuration}</h4>
                <Button size="sm" variant="ghost" className="h-6 text-xs" onClick={() => updateQuotaConfig('new_service', 'limit', 1000)}>
                  <Plus size={12} className="mr-1" /> {adminText.add_service}
                </Button>
              </div>

              {editingPlan.quotaConfig ? (
                <div className="space-y-4">
                  {Object.entries(editingPlan.quotaConfig).map(([service, config]) => {
                    const conf = config as Plan['quotaConfig'][string]
                    return (
                      <div key={service} className="p-3 bg-slate-50 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between items-center mb-2">
                          <div className="text-xs font-bold uppercase text-slate-500">{service}</div>
                          {service === 'new_service' && (
                            <input
                              className="text-xs border rounded p-1"
                              placeholder={adminText.service_name}
                              onBlur={(e) => {
                                if (e.target.value && e.target.value !== 'new_service') {
                                  const newConf = { ...editingPlan.quotaConfig }
                                  newConf[e.target.value] = newConf.new_service
                                  delete newConf.new_service
                                  setEditingPlan({ ...editingPlan, quotaConfig: newConf })
                                }
                              }}
                            />
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs mb-1">{adminText.limit}</label>
                            <input
                              type="number"
                              className="w-full border rounded p-1.5 text-sm bg-white dark:bg-slate-900 dark:border-slate-600"
                              value={conf.limit}
                              onChange={(e) => updateQuotaConfig(service, 'limit', Number(e.target.value))}
                            />
                          </div>
                          <div>
                            <label className="block text-xs mb-1">{adminText.period}</label>
                            <div className="relative">
                              <select
                                className="appearance-none block w-full border rounded p-1.5 text-sm bg-white dark:bg-slate-900 dark:border-slate-600 pr-6 cursor-pointer"
                                value={conf.period}
                                onChange={(e) => updateQuotaConfig(service, 'period', e.target.value)}
                              >
                                <option value="monthly">{adminText.monthly}</option>
                                <option value="lifetime">{adminText.lifetime}</option>
                                <option value="yearly">{adminText.yearly}</option>
                              </select>
                              <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={12} />
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-500">{adminText.no_quota_configuration}</p>
              )}
            </div>
          </div>
        )}
      </Modal>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {!loading && plans.map((plan) => (
          <Card key={plan.id} className={`relative transition-all ${!plan.isActive ? 'opacity-75 grayscale bg-slate-100 dark:bg-slate-800/50' : ''}`}>
            <div className="absolute top-4 right-4 flex gap-2">
              <button onClick={() => setEditingPlan(plan)} className="p-2 text-slate-400 hover:text-primary-600 bg-white dark:bg-slate-900 rounded-full shadow-sm"><Edit3 size={16} /></button>
              <button onClick={() => togglePlanStatus(plan)} className={`p-2 rounded-full shadow-sm bg-white dark:bg-slate-900 ${plan.isActive ? 'text-green-500 hover:text-green-600' : 'text-slate-400 hover:text-slate-600'}`}>
                {plan.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
              </button>
              <button onClick={() => handleDelete(plan.id)} className="p-2 text-slate-400 hover:text-red-600 bg-white dark:bg-slate-900 rounded-full shadow-sm"><Trash2 size={16} /></button>
            </div>
            <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
            <div className="text-3xl font-bold mb-4">${plan.price} <span className="text-sm font-normal text-slate-500">/ {plan.quotaConfig?.ocr?.period || 'mo'}</span></div>

            <div className="space-y-2 mb-4">
              {plan.quotaConfig ? (
                Object.entries(plan.quotaConfig).map(([key, conf]) => (
                  <div key={key} className="flex justify-between text-sm border-b border-slate-100 dark:border-slate-700 pb-1 last:border-0">
                    <span className="uppercase text-slate-500 font-semibold text-xs pt-0.5">{key}</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300">{conf.limit.toLocaleString()}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">{adminText.limit}: {plan.requestsLimit?.toLocaleString() ?? 0}</p>
              )}
            </div>

            <div className="flex gap-2 mt-4">
              {plan.isActive ? <Badge color="green">{t.common.active}</Badge> : <Badge color="red">{t.common.inactive}</Badge>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
