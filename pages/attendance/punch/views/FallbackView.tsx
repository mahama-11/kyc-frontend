import React from 'react'
import { Camera } from 'lucide-react'

interface FallbackViewProps {
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  t: any
}

export const FallbackView: React.FC<FallbackViewProps> = ({ onFileChange, t }) => {
  return (
    <div className="w-full max-w-sm flex flex-col items-center animate-fade-in">
      <div className="w-24 h-24 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-6">
        <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h2 className="text-xl font-bold text-slate-900 mb-2">{t.attendance.title_poor_lighting || 'Poor Lighting Condition'}</h2>
      <p className="text-slate-500 text-center mb-8 px-4">{t.attendance.desc_poor_lighting || "We couldn't recognize your face clearly. Please take a photo of your surroundings to complete the punch-in."}</p>

      <div className="w-full relative">
        <input type="file" accept="image/*" capture="environment" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" onChange={onFileChange} />
        <div className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30">
          <Camera className="w-6 h-6" />
          {t.attendance.btn_take_photo || 'Take Photo to Punch'}
        </div>
      </div>
    </div>
  )
}
