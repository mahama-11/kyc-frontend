import React from 'react'
import { ScanFace } from 'lucide-react'

interface ReadyViewProps {
  cachedName: string | null
  punchType: 'in' | 'out'
  isLocationReady: boolean
  loadingRecords: boolean
  onPunchTypeChange: (type: 'in' | 'out') => void
  onPunch: () => void
  onSwitchIdentity: () => void
  t: any
}

export const ReadyView: React.FC<ReadyViewProps> = ({
  cachedName,
  punchType,
  isLocationReady,
  loadingRecords,
  onPunchTypeChange,
  onPunch,
  onSwitchIdentity,
  t,
}) => {
  return (
    <div className="w-full max-w-sm flex flex-col items-center animate-fade-in">
      <h2 className="text-xl text-slate-500 mb-1">{t.attendance.welcome_back || 'Welcome back,'}</h2>
      <p className="text-2xl font-bold text-slate-800 mb-8">{cachedName}</p>

      <div className="flex bg-slate-200/50 p-1 rounded-full mb-8 shadow-inner">
        <button
          onClick={() => onPunchTypeChange('in')}
          className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${punchType === 'in' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          {t.attendance.filter_punch_in || 'Punch In'}
        </button>
        <button
          onClick={() => onPunchTypeChange('out')}
          className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${punchType === 'out' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          {t.attendance.filter_punch_out || 'Punch Out'}
        </button>
      </div>

      <button
        onClick={onPunch}
        disabled={!isLocationReady || loadingRecords}
        className={`group relative w-48 h-48 rounded-full text-white font-bold text-2xl flex flex-col items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed border-4 border-white ${
          punchType === 'in'
            ? 'bg-gradient-to-b from-blue-500 to-blue-600 shadow-[0_10px_40px_-10px_rgba(37,99,235,0.5)]'
            : 'bg-gradient-to-b from-orange-400 to-orange-500 shadow-[0_10px_40px_-10px_rgba(249,115,22,0.5)]'
        }`}
      >
        <ScanFace className="w-10 h-10 mb-2 opacity-90 group-hover:scale-110 transition-transform" />
        <span className="relative z-10">{punchType === 'in' ? (t.attendance.filter_punch_in || 'Punch In') : (t.attendance.filter_punch_out || 'Punch Out')}</span>
        <div className={`absolute inset-0 rounded-full border-[12px] animate-pulse pointer-events-none ${punchType === 'in' ? 'border-blue-500/20' : 'border-orange-500/20'}`}></div>
      </button>

      <button onClick={onSwitchIdentity} className="mt-6 text-sm text-slate-400 hover:text-slate-600 transition-colors">
        {t.attendance.switch_user || 'Not'} {cachedName}? {t.attendance.switch_user_action || 'Switch user'}
      </button>
    </div>
  )
}
