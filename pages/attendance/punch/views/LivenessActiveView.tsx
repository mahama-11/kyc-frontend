import React from 'react'

interface LivenessActiveViewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>
  livenessState: 'idle' | 'starting' | 'recording' | 'uploading' | 'verifying' | 'success' | 'error'
  countdown: number
  currentActionIndex: number
  livenessActions: string[]
  actionLabels: Record<string, string>
  smoothProgress: number
  onCancel: () => void
  t: any
}

export const LivenessActiveView: React.FC<LivenessActiveViewProps> = ({
  videoRef,
  livenessState,
  countdown,
  currentActionIndex,
  livenessActions,
  actionLabels,
  smoothProgress,
  onCancel,
  t,
}) => {
  return (
    <div className="w-full max-w-sm flex flex-col items-center mx-auto animate-fade-in z-[100] mt-10">
      <h2 className="text-xl font-bold text-slate-800 mb-2">Liveness Check</h2>
      <p className="text-slate-500 mb-8 text-center text-sm">
        {livenessState === 'starting' && 'Initializing camera...'}
        {livenessState === 'recording' && countdown > 0 && `Starting in ${countdown}...`}
        {livenessState === 'recording' && countdown === 0 && (
          <span className="text-blue-600 font-bold text-lg animate-pulse">
            {actionLabels[livenessActions[currentActionIndex]] || livenessActions[currentActionIndex]}
          </span>
        )}
        {livenessState === 'uploading' && 'Uploading video...'}
        {livenessState === 'verifying' && 'Verifying liveness...'}
        {livenessState === 'success' && 'Liveness verified!'}
      </p>

      {livenessState === 'recording' && countdown === 0 && livenessActions.length > 0 && (
        <div className="flex gap-2 mb-6">
          {livenessActions.map((action, idx) => {
            const isCompleted = idx < currentActionIndex
            const isCurrent = idx === currentActionIndex
            return (
              <div
                key={idx}
                className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all ${
                  isCompleted
                    ? 'bg-green-100 border-green-500 text-green-600'
                    : isCurrent
                      ? 'bg-blue-100 border-blue-500 text-blue-600 shadow-[0_0_10px_rgba(59,130,246,0.5)]'
                      : 'bg-slate-100 border-slate-300 text-slate-400'
                }`}
              >
                {isCompleted ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span className="text-xs font-bold">{idx + 1}</span>
                )}
              </div>
            )
          })}
        </div>
      )}

      <div className="w-64 h-64 rounded-full border-4 border-dashed border-blue-400 bg-slate-100 flex items-center justify-center relative overflow-hidden mb-8 shadow-xl">
        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover transform -scale-x-100" />
        <div className="absolute inset-0 bg-blue-900/10 pointer-events-none"></div>
        <div className="absolute inset-0 border-[10px] border-white/60 rounded-full pointer-events-none"></div>

        {livenessState === 'recording' && countdown === 0 && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ transform: 'rotate(-90deg)' }} viewBox="0 0 256 256">
            <circle
              cx="128"
              cy="128"
              r="124"
              fill="none"
              stroke="rgba(59, 130, 246, 0.8)"
              strokeWidth="8"
              strokeDasharray="779.11"
              strokeDashoffset={779.11 - (779.11 * smoothProgress) / 100}
              className="transition-all duration-100 ease-linear"
            />
          </svg>
        )}

        {(livenessState === 'uploading' || livenessState === 'verifying') && (
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm flex flex-col items-center justify-center z-10 animate-fade-in">
            <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mb-3"></div>
            <div className="text-white font-bold tracking-wider">
              {livenessState === 'uploading' ? (t.attendance.loading_processing || 'Uploading...') : (t.attendance.title_verifying || 'Verifying...')}
            </div>
          </div>
        )}
      </div>

      <button onClick={onCancel} className="text-slate-500 underline mt-4">
        {t.attendance.btn_cancel || 'Cancel'}
      </button>
    </div>
  )
}
