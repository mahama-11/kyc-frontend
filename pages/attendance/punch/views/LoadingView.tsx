import React from 'react'

interface LoadingViewProps {
  capturedImage: string | null
  loadingText: string
  t: any
}

export const LoadingView: React.FC<LoadingViewProps> = ({ capturedImage, loadingText, t }) => {
  return (
    <div className="w-full flex flex-col items-center justify-center animate-fade-in">
      {capturedImage ? (
        <div className="relative w-48 h-48 rounded-full overflow-hidden mb-8 shadow-2xl border-4 border-blue-100">
          <img src={capturedImage} alt="Captured" className="w-full h-full object-cover transform -scale-x-100" />
          <div className="absolute inset-0 bg-blue-500/20"></div>
          <div className="absolute left-0 w-full h-1 bg-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.8)]" style={{ animation: 'scan 2s cubic-bezier(0.4, 0, 0.2, 1) infinite' }}></div>
          <style>{`
            @keyframes scan {
              0% { top: 0; }
              50% { top: 100%; }
              100% { top: 0; }
            }
          `}</style>
        </div>
      ) : (
        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-6"></div>
      )}
      <h2 className="text-xl font-bold text-slate-800">{loadingText}</h2>
      <p className="text-slate-500 mt-2">{t.attendance.msg_wait_moment || 'Please wait a moment'}</p>
    </div>
  )
}
