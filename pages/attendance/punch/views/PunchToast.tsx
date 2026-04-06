import React from 'react'

interface PunchToastProps {
  text: string
  isError: boolean
}

export const PunchToast: React.FC<PunchToastProps> = ({ text, isError }) => {
  if (!text) return null

  return (
    <div className="absolute bottom-10 left-4 right-4 z-50 animate-fade-in">
      <div className={`${isError ? 'bg-rose-600/95 border-rose-500/20 text-white' : 'bg-slate-900/95 border-white/10 text-white'} backdrop-blur px-4 py-3.5 rounded-2xl shadow-2xl text-sm flex items-start gap-3 border mx-auto max-w-sm w-full`}>
        {isError ? (
          <svg className="w-5 h-5 text-white/90 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        ) : (
          <svg className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )}
        <span className="leading-relaxed whitespace-normal break-words">{text}</span>
      </div>
    </div>
  )
}
