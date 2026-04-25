import React from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { AttendanceMagicLinks } from '../types'
import { useAttendanceAdminText } from '../attendanceAdminUi'

interface MagicLinkPanelProps {
  magicLinks: AttendanceMagicLinks | null
  loading: boolean
  onRotate: () => void
}

export const MagicLinkPanel: React.FC<MagicLinkPanelProps> = ({ magicLinks, loading, onRotate }) => {
  const { text } = useAttendanceAdminText()

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/40">
      <div className="border-b border-slate-100 bg-gradient-to-br from-slate-50 via-slate-50 to-blue-50/70 p-6 md:p-8">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">{text('qr_panel_title')}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">{text('qr_panel_desc')}</p>
      </div>

      <div className="p-6 md:p-8 space-y-6">
        {magicLinks ? (
          <>
            <div className="group rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 transition-all hover:bg-slate-50 hover:shadow-md hover:border-slate-300">
              <div className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-700">{text('qr_clock_title')}</div>
              <div className="flex justify-center rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/50 group-hover:ring-slate-300 transition-all">
                <QRCodeSVG value={magicLinks.punch_url} size={180} level="H" />
              </div>
            </div>

            <div className="group rounded-2xl border border-emerald-200/80 bg-emerald-50/30 p-6 transition-all hover:bg-emerald-50/50 hover:shadow-md hover:border-emerald-300">
              <div className="mb-4 text-sm font-semibold uppercase tracking-wide text-emerald-800">{text('qr_enroll_title')}</div>
              <div className="flex justify-center rounded-2xl bg-white p-5 shadow-sm ring-1 ring-emerald-200/50 group-hover:ring-emerald-300 transition-all">
                <QRCodeSVG value={magicLinks.enroll_url} size={140} level="M" fgColor="#065f46" />
              </div>
            </div>

            <button
              onClick={onRotate}
              disabled={loading}
              className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3.5 text-sm font-bold text-slate-700 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm"
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5 mr-2 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              ) : null}
              {loading ? text('loading') : text('btn_refresh_qr')}
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 py-16 px-6 text-center bg-slate-50/50">
            <svg className="mx-auto mb-4 h-12 w-12 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
            <div className="mb-6 text-sm font-medium text-slate-500">{text('no_qr_generated')}</div>
            <button onClick={onRotate} disabled={loading} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center mx-auto transition-all shadow-md hover:shadow-blue-500/20">
              {loading ? (
                <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              ) : null}
              {loading ? text('loading') : text('btn_generate_qr')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
