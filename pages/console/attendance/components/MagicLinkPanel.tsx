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
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/60">
      <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-blue-50/70 p-6">
        <h2 className="text-lg font-bold text-slate-900">{text('qr_panel_title')}</h2>
        <p className="mt-1 text-sm text-slate-500">{text('qr_panel_desc')}</p>
      </div>

      <div className="p-6 space-y-4">
        {magicLinks ? (
          <>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              <div className="mb-3 text-sm font-semibold text-slate-800">{text('qr_clock_title')}</div>
              <div className="flex justify-center rounded-xl bg-white p-4 shadow-sm">
                <QRCodeSVG value={magicLinks.punch_url} size={160} level="H" />
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="mb-3 text-sm font-semibold text-emerald-800">{text('qr_enroll_title')}</div>
              <div className="bg-white p-3 rounded-xl shadow-sm">
                <QRCodeSVG value={magicLinks.enroll_url} size={120} level="M" fgColor="#065f46" />
              </div>
            </div>

            <button
              onClick={onRotate}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-blue-200 hover:text-blue-700"
            >
              {text('btn_refresh_qr')}
            </button>
          </>
        ) : (
          <div className="text-center py-10 text-slate-500">
            <div className="mb-4">{text('no_qr_generated')}</div>
            <button onClick={onRotate} disabled={loading} className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50">
              {loading ? text('loading') : text('btn_generate_qr')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
