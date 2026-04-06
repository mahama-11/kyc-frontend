import React from 'react'

interface CameraPunchViewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  isCameraActive: boolean
  onPrimary: () => void
  onCancel: () => void
  t: any
}

export const CameraPunchView: React.FC<CameraPunchViewProps> = ({ videoRef, canvasRef, isCameraActive, onPrimary, onCancel, t }) => {
  return (
    <div className="w-full max-w-sm flex flex-col items-center mx-auto animate-fade-in">
      <h2 className="text-xl font-bold text-slate-800 mb-2">{t.attendance.title_face_verification || 'Face Verification'}</h2>
      <p className="text-slate-500 mb-8 text-center text-sm">{t.attendance.desc_face_verification || 'Please position your face in the circle to punch in.'}</p>

      <div className="w-64 h-64 rounded-full border-4 border-dashed border-blue-400 bg-slate-100 flex items-center justify-center relative overflow-hidden mb-8 shadow-xl">
        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover transform -scale-x-100" />
        <div className="absolute inset-0 bg-blue-900/10 pointer-events-none"></div>
        <div className="absolute inset-0 border-[10px] border-white/60 rounded-full pointer-events-none"></div>
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <button
        onClick={onPrimary}
        className={`w-full text-white py-4 rounded-2xl font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 ${isCameraActive ? 'bg-blue-600 shadow-blue-600/30 hover:bg-blue-700 active:scale-95' : 'bg-slate-400 shadow-slate-400/30 hover:bg-slate-500'}`}
      >
        {isCameraActive ? (t.attendance.btn_verify_punch_in || 'Verify & Punch In') : (t.attendance.btn_enable_camera_punch_in || 'Enable Camera to Punch In')}
      </button>

      <button onClick={onCancel} className="mt-6 text-sm text-slate-500 hover:text-slate-700 transition-colors font-medium">
        {t.attendance.btn_cancel || 'Cancel'}
      </button>
    </div>
  )
}
