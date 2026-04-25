import React from 'react'
import { AttendanceSite, AttendanceSiteCenterPointSubmission } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface SiteCenterSubmissionsPanelProps {
  sites: AttendanceSite[]
  submissions: AttendanceSiteCenterPointSubmission[]
  onReview: (id: string, payload: { action: 'approve' | 'reject'; review_note?: string; radius_meters?: number }) => Promise<boolean>
}

export const SiteCenterSubmissionsPanel: React.FC<SiteCenterSubmissionsPanelProps> = ({ sites, submissions, onReview }) => {
  const { text, formatDateTime } = useAttendanceAdminText()
  const [notes, setNotes] = React.useState<Record<string, string>>({})
  const [radiusOverrides, setRadiusOverrides] = React.useState<Record<string, string>>({})
  const [loadingId, setLoadingId] = React.useState('')
  const siteNameMap = React.useMemo(() => Object.fromEntries(sites.map((site) => [site.id, site.name])), [sites])

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text('site_center_submissions_title', 'Center point submissions')}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text('site_center_submissions_desc', 'Review and approve center point calibrations submitted from manager H5.')}</p>
      </div>

      <div className="space-y-3">
        {submissions.map((submission) => (
          <div key={submission.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-medium text-slate-800 dark:text-slate-100">{siteNameMap[submission.site_id] || submission.site_id}</div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {submission.source} · {submission.submitted_by_label || text('value_not_available')} · {formatDateTime(submission.created_at)}
                </div>
              </div>
              <AttendanceStatusBadge status={submission.status} />
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                {text('label_latitude', 'Latitude')}: {submission.candidate_latitude.toFixed(6)}
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                {text('label_longitude', 'Longitude')}: {submission.candidate_longitude.toFixed(6)}
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                {text('label_accuracy_meters', 'Accuracy')}: {Math.round(submission.accuracy_meters || 0)}
                {text('metric_radius_suffix')}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_180px]">
              <textarea
                value={notes[submission.id] || ''}
                onChange={(event) =>
                  setNotes((current) => ({
                    ...current,
                    [submission.id]: event.target.value,
                  }))
                }
                placeholder={text('placeholder_review_note', 'Add review note')}
                className="min-h-24 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
              />
              <input
                value={radiusOverrides[submission.id] || ''}
                onChange={(event) =>
                  setRadiusOverrides((current) => ({
                    ...current,
                    [submission.id]: event.target.value,
                  }))
                }
                placeholder={text('placeholder_override_radius', 'Apply radius (m)')}
                className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
              />
            </div>

            {submission.status === 'pending' && (
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={loadingId === submission.id}
                  onClick={async () => {
                    setLoadingId(submission.id)
                    try {
                      await onReview(submission.id, {
                        action: 'approve',
                        review_note: notes[submission.id],
                        radius_meters: radiusOverrides[submission.id] ? Number(radiusOverrides[submission.id]) : undefined,
                      })
                    } finally {
                      setLoadingId('')
                    }
                  }}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loadingId === submission.id ? text('saving') : text('review_approve', 'Approve')}
                </button>
                <button
                  type="button"
                  disabled={loadingId === submission.id}
                  onClick={async () => {
                    setLoadingId(submission.id)
                    try {
                      await onReview(submission.id, {
                        action: 'reject',
                        review_note: notes[submission.id],
                      })
                    } finally {
                      setLoadingId('')
                    }
                  }}
                  className="rounded-xl border border-rose-200 px-4 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                >
                  {text('review_reject', 'Reject')}
                </button>
              </div>
            )}
          </div>
        ))}

        {submissions.length === 0 && <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-6 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">{text('site_center_submissions_empty', 'No center point submissions yet.')}</div>}
      </div>
    </div>
  )
}
