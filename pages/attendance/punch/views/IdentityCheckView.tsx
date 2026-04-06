import React from 'react'
import { UserCheck } from 'lucide-react'

interface IdentityCheckViewProps {
  phoneSuffix: string
  setPhoneSuffix: (value: string) => void
  onSubmit: () => void
  t: any
}

export const IdentityCheckView: React.FC<IdentityCheckViewProps> = ({ phoneSuffix, setPhoneSuffix, onSubmit, t }) => {
  return (
    <div className="w-full max-w-sm animate-fade-in flex flex-col items-center">
      <div className="w-20 h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center text-blue-500 mb-6 border border-slate-100">
        <UserCheck className="w-10 h-10" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 mb-2">{t.attendance.title_identify || 'Identify Yourself'}</h2>
      <p className="text-slate-500 text-sm text-center mb-8">{t.attendance.desc_identify || 'Enter the last 4 digits of your Employee ID to verify your identity.'}</p>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
        className="w-full"
      >
        <input
          type="tel"
          maxLength={4}
          value={phoneSuffix}
          onChange={(e) => setPhoneSuffix(e.target.value)}
          placeholder={t.attendance.placeholder_4_digits || 'e.g. 5678'}
          className="w-full text-center text-2xl tracking-[0.5em] font-bold border-slate-200 rounded-xl py-4 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
        />
        <button
          type="submit"
          disabled={phoneSuffix.length !== 4}
          className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold mt-4 hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {t.attendance.btn_confirm_identity || 'Confirm Identity'}
        </button>
      </form>
    </div>
  )
}
