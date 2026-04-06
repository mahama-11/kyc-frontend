import React from 'react'
import { CheckCircle } from 'lucide-react'

interface SuccessViewProps {
  selfServiceEnabled: boolean
  currentTime: Date
  onDone: () => void
  onViewRecords: () => void
  t: any
}

export const SuccessView: React.FC<SuccessViewProps> = ({ selfServiceEnabled, currentTime, onDone, onViewRecords, t }) => {
  return (
    <div className="w-full flex flex-col items-center animate-fade-in">
      <div className="w-24 h-24 bg-emerald-500 text-white rounded-full flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/30">
        <CheckCircle className="w-12 h-12" />
      </div>
      <h2 className="text-3xl font-bold text-slate-900 mb-2">{t.attendance.title_success || 'Success!'}</h2>
      <p className="text-slate-500 mb-8">{t.attendance.desc_punched_in_at || 'Punched in at '} {currentTime.getHours().toString().padStart(2, '0')}:{currentTime.getMinutes().toString().padStart(2, '0')}</p>

      <div className="w-full space-y-4 px-4">
        <button onClick={onDone} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30">
          {t.attendance.btn_done || 'Done'}
        </button>
        {selfServiceEnabled && (
          <button onClick={onViewRecords} className="w-full bg-slate-100 text-slate-700 py-4 rounded-xl font-bold hover:bg-slate-200 transition-colors border border-slate-300">
            {t.attendance.btn_view_records || 'View My Records'}
          </button>
        )}
      </div>
    </div>
  )
}
