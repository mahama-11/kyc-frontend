import React from 'react'
import { UserCheck } from 'lucide-react'

interface IdentitySelectViewProps {
  matchedIdentities: any[]
  onSelect: (match: any) => void
  onBack: () => void
  maskMiddle: (value: string | undefined | null, head?: number, tail?: number) => string
  t: any
}

export const IdentitySelectView: React.FC<IdentitySelectViewProps> = ({ matchedIdentities, onSelect, onBack, maskMiddle, t }) => {
  return (
    <div className="w-full max-w-sm animate-fade-in flex flex-col items-center">
      <h2 className="text-xl font-bold text-slate-900 mb-2">{t.attendance.title_multiple_matches || 'Multiple Matches Found'}</h2>
      <p className="text-slate-500 text-sm text-center mb-6">{t.attendance.desc_multiple_matches || 'Please select your identity from the list below.'}</p>

      <div className="w-full space-y-3 max-h-[26rem] overflow-y-auto pr-2">
        {matchedIdentities.map((match, idx) => (
          <button
            key={idx}
            onClick={() => onSelect(match)}
            className="w-full text-left bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-blue-500 hover:shadow-md transition-all flex items-center justify-between"
          >
            <div className="flex-1">
              <div className="font-bold text-slate-800 text-base">{maskMiddle(match.name, 2, 2)}</div>
              <div className="text-xs text-slate-500 mt-2 space-y-1">
                {match.employee_no && (
                  <div className="flex"><span className="inline-block w-16 text-slate-400 font-medium">Emp No:</span> <span className="font-mono">{maskMiddle(match.employee_no, 2, 2)}</span></div>
                )}
                {match.phone && (
                  <div className="flex"><span className="inline-block w-16 text-slate-400 font-medium">Phone:</span> <span className="font-mono">{maskMiddle(match.phone, 3, 3)}</span></div>
                )}
                {match.id_number && (
                  <div className="flex"><span className="inline-block w-16 text-slate-400 font-medium">ID No:</span> <span className="font-mono">{maskMiddle(match.id_number, 4, 4)}</span></div>
                )}
              </div>
            </div>
            <UserCheck className="w-6 h-6 text-blue-500 opacity-50 shrink-0 ml-2" />
          </button>
        ))}
      </div>

      <button onClick={onBack} className="text-slate-500 underline mt-6 text-sm">
        {t.attendance.btn_back || 'Back'}
      </button>
    </div>
  )
}
