import React from 'react'
import { MapPin, MapPinOff } from 'lucide-react'

interface PunchScaffoldProps {
  children: React.ReactNode
  state: string
  selfServiceEnabled: boolean
  employeeIdNumber: string | null
  currentTime: Date
  lang: string
  locationStateStatus: string
  displayLocationText: string
  onOpenRecords: () => void
  recordsTitle: string
}

export const PunchScaffold: React.FC<PunchScaffoldProps> = ({
  children,
  state,
  selfServiceEnabled,
  employeeIdNumber,
  currentTime,
  lang,
  locationStateStatus,
  displayLocationText,
  onOpenRecords,
  recordsTitle,
}) => {
  const locale = lang === 'en' ? 'en-US' : lang === 'zh' ? 'zh-CN' : lang === 'th' ? 'th-TH' : lang === 'id' ? 'id-ID' : 'ms-MY'

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-blue-100 to-transparent opacity-50 pointer-events-none" />

      <div className="pt-12 pb-8 px-6 text-center relative z-10 mt-6">
        {selfServiceEnabled && employeeIdNumber && state !== 'records' && state !== 'identity_check' && state !== 'identity_select' && (
          <button
            onClick={onOpenRecords}
            className="absolute top-6 left-6 p-2 bg-white/80 backdrop-blur-md border border-slate-200 text-slate-600 rounded-full shadow-sm hover:bg-slate-50 transition-all z-20 group flex items-center justify-center"
            title={recordsTitle}
          >
            <svg className="w-5 h-5 group-hover:text-blue-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </button>
        )}

        <div className="text-5xl font-light text-slate-800 tracking-tight tabular-nums flex justify-center items-baseline">
          <span>{currentTime.getHours().toString().padStart(2, '0')}:{currentTime.getMinutes().toString().padStart(2, '0')}</span>
          <span className="text-2xl text-slate-400 ml-1">:{currentTime.getSeconds().toString().padStart(2, '0')}</span>
        </div>
        <div className="text-slate-500 mt-2 font-medium">
          {new Intl.DateTimeFormat(locale, { weekday: 'long', month: 'long', day: 'numeric' }).format(currentTime)}
        </div>
        <div className={`mt-3 text-xs inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ${locationStateStatus === 'ready' || locationStateStatus === 'not_required' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
          {locationStateStatus === 'ready' || locationStateStatus === 'not_required' ? <MapPin className="w-3.5 h-3.5" /> : <MapPinOff className="w-3.5 h-3.5" />}
          {displayLocationText}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10 w-full">
        {children}
      </div>
    </div>
  )
}
