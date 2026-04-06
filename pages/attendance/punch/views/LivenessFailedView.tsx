import React from 'react'

interface LivenessFailedViewProps {
  onRetry: () => void
  onFallback: () => void
  onCancel: () => void
  t: any
}

export const LivenessFailedView: React.FC<LivenessFailedViewProps> = ({ onRetry, onFallback, onCancel, t }) => {
  return (
    <div className="w-full max-w-sm flex flex-col items-center mx-auto animate-fade-in mt-10">
      <div className="w-20 h-20 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-rose-500/20">
        <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h2 className="text-2xl font-bold text-slate-800 mb-2">{t.attendance.toast_liveness_failed || 'Verification Failed'}</h2>
      <p className="text-slate-500 text-center mb-8 px-4">
        {t.attendance.liveness_failed_desc || "We couldn't verify your live actions. Please ensure good lighting and follow the instructions carefully."}
      </p>

      <div className="w-full space-y-4 px-4">
        <button onClick={onRetry} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30">
          {t.attendance.btn_retry || 'Retry'}
        </button>

        <button onClick={onFallback} className="w-full bg-slate-100 text-slate-700 py-4 rounded-xl font-bold hover:bg-slate-200 transition-colors border border-slate-300">
          {t.attendance.btn_use_fallback || 'Use Manual Fallback (Photo)'}
        </button>

        <button onClick={onCancel} className="w-full text-slate-500 py-2 font-medium hover:text-slate-700 transition-colors">
          {t.attendance.btn_cancel || 'Cancel'}
        </button>
      </div>
    </div>
  )
}
