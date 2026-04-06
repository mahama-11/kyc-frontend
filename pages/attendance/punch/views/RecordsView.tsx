import React from 'react'
import { AlertCircle, MapPin, ShieldCheck, User } from 'lucide-react'

interface RecordsViewProps {
  t: any
  lang: string
  employeeNo: string | null
  recordsYearMonth: string
  recordsFilterStatus: string
  setRecordsYearMonth: (value: string) => void
  setRecordsFilterStatus: (value: string) => void
  fetchMyRecords: (month?: string) => void
  loadingRecords: boolean
  myRecords: any[]
  expandedRecordIdx: number | null
  setExpandedRecordIdx: (value: number | null) => void
  onBack: () => void
}

export const RecordsView: React.FC<RecordsViewProps> = ({
  t,
  lang,
  employeeNo,
  recordsYearMonth,
  recordsFilterStatus,
  setRecordsYearMonth,
  setRecordsFilterStatus,
  fetchMyRecords,
  loadingRecords,
  myRecords,
  expandedRecordIdx,
  setExpandedRecordIdx,
  onBack,
}) => {
  const locale = lang === 'en' ? 'en-US' : lang === 'zh' ? 'zh-CN' : lang === 'th' ? 'th-TH' : lang === 'id' ? 'id-ID' : 'ms-MY'

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center animate-fade-in pt-2">
      <h2 className="text-2xl font-bold text-slate-800 mb-2">{t.attendance.title_my_records || 'My Records'}</h2>
      {employeeNo && (
        <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-medium mb-4 flex items-center gap-2">
          <User className="w-4 h-4" />
          {t.attendance.label_employee_id || 'Employee ID'}: {employeeNo}
        </div>
      )}

      <div className="w-full flex gap-2 mb-4 px-1">
        <input
          type="month"
          value={recordsYearMonth}
          onChange={(e) => {
            setRecordsYearMonth(e.target.value)
            fetchMyRecords(e.target.value)
          }}
          className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
        />
        <select
          value={recordsFilterStatus}
          onChange={(e) => setRecordsFilterStatus(e.target.value)}
          className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
        >
          <option value="all">{t.attendance.filter_all_status || 'All Status'}</option>
          <option value="success">{t.attendance.status_normal || 'Normal'}</option>
          <option value="failed">{t.attendance.status_exception || 'Exception'}</option>
          <option value="requires_review">{t.attendance.filter_requires_review || 'Requires Review'}</option>
        </select>
      </div>

      <div className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        {loadingRecords ? (
          <div className="p-8 flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : myRecords.length === 0 ? (
          <div className="p-8 text-center text-slate-500">{t.attendance.no_records || 'No punch records found.'}</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {(() => {
              const filtered = myRecords.filter((r) => {
                if (recordsFilterStatus !== 'all') {
                  if (recordsFilterStatus === 'success' && r.status !== 'success') return false
                  if (recordsFilterStatus === 'failed' && r.status !== 'failed') return false
                  if (recordsFilterStatus === 'requires_review' && r.status !== 'requires_review') return false
                }
                return true
              })

              if (filtered.length === 0) return <div className="p-8 text-center text-slate-500">{t.attendance.no_records || 'No records found.'}</div>

              const grouped: Record<string, any[]> = {}
              filtered.forEach((r) => {
                const dateObj = new Date(r.punch_time)
                const dateKey = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`
                if (!grouped[dateKey]) grouped[dateKey] = []
                grouped[dateKey].push(r)
              })

              let globalIndex = 0
              return Object.entries(grouped).map(([dateKey, dayRecords]) => (
                <div key={dateKey} className="w-full">
                  <div className="bg-slate-50 px-4 py-2 text-xs font-bold text-slate-500 sticky top-0 z-10 border-b border-slate-100">
                    {new Intl.DateTimeFormat(locale, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(dateKey))}
                  </div>
                  <div className="divide-y divide-slate-50">
                    {dayRecords.map((r) => {
                      const currentIndex = globalIndex++
                      const isExpanded = expandedRecordIdx === currentIndex
                      return (
                        <div key={r.id || currentIndex} className="flex flex-col transition-colors">
                          <div
                            onClick={() => setExpandedRecordIdx(isExpanded ? null : currentIndex)}
                            className="p-4 flex justify-between items-center hover:bg-slate-50 cursor-pointer active:bg-slate-100 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-2 h-2 rounded-full ${r.status === 'success' ? 'bg-emerald-500' : r.status === 'requires_review' ? 'bg-amber-500' : 'bg-rose-500'}`}></div>
                              <div className="flex flex-col">
                                <span className="font-bold text-slate-800 text-lg tracking-tight">
                                  {new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(r.punch_time))}
                                </span>
                                <span className="text-xs font-medium text-slate-500">
                                  {r.punch_type === 'in' ? (t.attendance.filter_punch_in || 'Punch In') : (t.attendance.filter_punch_out || 'Punch Out')}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 text-slate-400">
                              {r.status !== 'success' && (
                                <span className={`text-xs font-bold px-2 py-1 rounded-md ${r.status === 'requires_review' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>
                                  {r.status === 'requires_review' ? 'Reviewing' : 'Exception'}
                                </span>
                              )}
                              <svg className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="bg-slate-50/80 px-4 pb-4 pt-1 animate-fade-in text-sm border-t border-slate-100">
                              <div className="space-y-3 mt-2">
                                {r.location_address && (
                                  <div className="flex items-start gap-2">
                                    <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                                    <span className="text-slate-600">{r.location_address}</span>
                                  </div>
                                )}
                                <div className="flex items-center gap-2">
                                  <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
                                  <span className="text-slate-600">
                                    {t.attendance.label_device || 'Device'}: {r.punch_method === 'fallback_photo' ? 'Photo Fallback' : 'Liveness AI'}
                                  </span>
                                </div>
                                {r.photo_url && (
                                  <div className="mt-3">
                                    <div className="text-xs text-slate-400 mb-1">{t.attendance.label_photo || 'Photo'}:</div>
                                    <img src={r.photo_url} alt="Punch capture" className="w-24 h-24 object-cover rounded-lg border border-slate-200 shadow-sm" />
                                  </div>
                                )}
                                {r.status === 'failed' && (
                                  <button className="mt-3 w-full py-2 bg-white border border-rose-200 text-rose-600 font-bold rounded-lg hover:bg-rose-50 transition-colors flex items-center justify-center gap-2">
                                    <AlertCircle className="w-4 h-4" />
                                    {t.attendance.label_appeal || 'Appeal'}
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))
            })()}
          </div>
        )}
      </div>

      <button onClick={onBack} className="w-full max-w-xs bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30 mb-8">
        Back to Punch
      </button>
    </div>
  )
}
