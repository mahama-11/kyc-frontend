import React from 'react'
import { AttendanceReviewItem } from '../types'
import { AttendanceStatusBadge, useAttendanceAdminText } from '../attendanceAdminUi'

interface ReviewsPanelProps {
  reviews: AttendanceReviewItem[]
  actionLoadingId?: string
  onInspectEmployee?: (employeeId: string) => void
  onAction: (id: string, action: 'approve' | 'reject', reviewReason?: string, decisionNotes?: string) => Promise<boolean>
}

export const ReviewsPanel: React.FC<ReviewsPanelProps> = ({ reviews, actionLoadingId, onInspectEmployee, onAction }) => {
  const { formatDateTime, formatRelativeTime, text } = useAttendanceAdminText()
  const [selectedId, setSelectedId] = React.useState<string | null>(reviews[0]?.id || null)
  const [reviewReason, setReviewReason] = React.useState('')
  const [decisionNotes, setDecisionNotes] = React.useState('')
  const [confirmRejectId, setConfirmRejectId] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!selectedId && reviews[0]?.id) {
      setSelectedId(reviews[0].id)
    }
    if (selectedId && !reviews.some((item) => item.id === selectedId)) {
      setSelectedId(reviews[0]?.id || null)
      setReviewReason('')
      setDecisionNotes('')
    }
  }, [reviews, selectedId])

  const selectedReview = reviews.find((item) => item.id === selectedId) || null

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">{text('reviews_title')}</h2>
        <span className="inline-flex items-center justify-center rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20">
          {reviews.length} {text('reviews_items_suffix')}
        </span>
      </div>

      {reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-12 px-6 text-center dark:border-slate-700 dark:bg-slate-950/50">
          <svg className="mx-auto mb-4 h-12 w-12 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-semibold text-slate-900">{text('reviews_empty')}</h3>
          <p className="mt-1 text-sm text-slate-500">所有考勤记录已处理完毕</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[340px_minmax(0,1fr)] gap-6">
          <div className="flex flex-col gap-3 max-h-[600px] overflow-y-auto pr-2 no-scrollbar">
            {reviews.map((review) => {
              const active = review.id === selectedId
              return (
                <button
                  key={review.id}
                  onClick={() => {
                    setSelectedId(review.id)
                    setReviewReason(review.review_reason || '')
                    setDecisionNotes(review.decision_notes || '')
                    onInspectEmployee?.(review.employee_id)
                  }}
                  className={`w-full rounded-2xl border p-4 text-left transition-all duration-200 ease-out outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
                    active ? 'border-blue-300 bg-blue-50/50 shadow-md shadow-blue-500/5 translate-x-1' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-semibold text-slate-900 truncate">{review.employee.name || review.employee.employee_no || review.employee_id}</div>
                    <AttendanceStatusBadge status={review.review_status} />
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mt-2.5">
                    <span className="rounded-md bg-white px-2 py-0.5 border border-slate-200/60 shadow-sm">{review.event.punch_type.toUpperCase()}</span>
                    <span className="text-slate-400" title={formatDateTime(review.event.punch_time)}>{formatRelativeTime(review.event.punch_time)}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-3 line-clamp-2 bg-white/50 rounded-lg p-2 border border-slate-100">{review.review_reason || text('review_reason')}</div>
                </button>
              )
            })}
          </div>

          {selectedReview && (
            <div className="flex flex-col gap-6 rounded-3xl border border-slate-200/80 bg-slate-50/40 p-6 md:p-8 shadow-inner">
              <div className="flex flex-col gap-1">
                <button onClick={() => onInspectEmployee?.(selectedReview.employee_id)} className="text-2xl font-bold text-slate-900 hover:text-blue-600 text-left w-fit transition-colors">
                  {selectedReview.employee.name || selectedReview.employee.employee_no}
                </button>
                <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                  <span className="font-mono bg-slate-200/50 px-1.5 py-0.5 rounded text-xs">{selectedReview.employee.employee_no || selectedReview.employee_id}</span>
                  <span>·</span>
                  <span className="font-medium text-slate-700">{selectedReview.event.punch_type.toUpperCase()}</span>
                  <span>·</span>
                  <span title={formatDateTime(selectedReview.event.punch_time)}>{formatRelativeTime(selectedReview.event.punch_time)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <InfoCard label={text('label_event_status')} value={<AttendanceStatusBadge status={selectedReview.event.status} />} />
                <InfoCard label={text('label_review_status')} value={<AttendanceStatusBadge status={selectedReview.review_status} />} />
                <InfoCard label={text('label_created_at')} value={<span title={formatDateTime(selectedReview.created_at)}>{formatRelativeTime(selectedReview.created_at)}</span>} />
              </div>

              <div className="flex flex-col gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-700">{text('review_reason')}</label>
                  <textarea
                    value={reviewReason}
                    onChange={(e) => setReviewReason(e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
                    placeholder={text('review_reason_placeholder')}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-700">{text('review_notes')}</label>
                  <textarea
                    value={decisionNotes}
                    onChange={(e) => setDecisionNotes(e.target.value)}
                    rows={4}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-500/20"
                    placeholder={text('review_notes_placeholder')}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200/80">
                <button
                  onClick={() => onAction(selectedReview.id, 'approve', reviewReason, decisionNotes)}
                  disabled={actionLoadingId === selectedReview.id}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[140px] transition-all shadow-sm hover:shadow-emerald-500/20"
                >
                  {actionLoadingId === selectedReview.id ? (
                    <svg className="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  ) : null}
                  {text('review_approve')}
                </button>

                {confirmRejectId === selectedReview.id ? (
                  <div className="flex items-center gap-2 bg-rose-50 px-4 py-2 rounded-xl border border-rose-200/60 shadow-sm animate-fade-in">
                    <span className="text-sm font-medium text-rose-800 mr-2">Confirm reject?</span>
                    <button
                      onClick={() => setConfirmRejectId(null)}
                      className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-200 hover:text-slate-900 rounded-lg transition-colors active:scale-[0.98]"
                      disabled={actionLoadingId === selectedReview.id}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        onAction(selectedReview.id, 'reject', reviewReason, decisionNotes)
                        setConfirmRejectId(null)
                      }}
                      disabled={actionLoadingId === selectedReview.id}
                      className="px-4 py-1.5 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 active:scale-[0.98] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm flex items-center justify-center min-w-[80px]"
                    >
                      {actionLoadingId === selectedReview.id ? (
                        <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      ) : 'Confirm'}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmRejectId(selectedReview.id)}
                    disabled={actionLoadingId === selectedReview.id}
                    className="px-6 py-2.5 rounded-xl bg-white border border-rose-200 text-rose-600 text-sm font-semibold hover:bg-rose-50 hover:border-rose-300 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed min-w-[140px] transition-all shadow-sm"
                  >
                    {text('review_reject')}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const InfoCard: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex flex-col justify-center rounded-2xl border border-slate-200/60 bg-white px-4 py-4 shadow-sm hover:shadow-md transition-shadow">
    <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</div>
    <div className="text-sm font-semibold text-slate-900 mt-1.5 flex items-center">{value || '-'}</div>
  </div>
)
