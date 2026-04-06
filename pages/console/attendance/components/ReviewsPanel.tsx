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
  const { formatDateTime, text } = useAttendanceAdminText()
  const [selectedId, setSelectedId] = React.useState<string | null>(reviews[0]?.id || null)
  const [reviewReason, setReviewReason] = React.useState('')
  const [decisionNotes, setDecisionNotes] = React.useState('')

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
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-900">{text('reviews_title')}</h2>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          {reviews.length} {text('reviews_items_suffix')}
        </span>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-sm text-slate-500">
          {text('reviews_empty')}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[320px_minmax(0,1fr)] gap-4">
          <div className="space-y-3">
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
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    active ? 'border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-semibold text-slate-800">{review.employee.name || review.employee.employee_no || review.employee_id}</div>
                    <AttendanceStatusBadge status={review.review_status} />
                  </div>
                  <div className="text-sm text-slate-500 mt-1">
                    {review.event.punch_type.toUpperCase()} · {formatDateTime(review.event.punch_time)}
                  </div>
                  <div className="text-xs text-slate-400 mt-2">{review.review_reason || text('review_reason')}</div>
                </button>
              )
            })}
          </div>

          {selectedReview && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
              <div>
                <button onClick={() => onInspectEmployee?.(selectedReview.employee_id)} className="text-lg font-semibold text-slate-900 hover:text-blue-600">
                  {selectedReview.employee.name || selectedReview.employee.employee_no}
                </button>
                <div className="text-sm text-slate-500 mt-1">
                  {selectedReview.employee.employee_no || selectedReview.employee_id} · {selectedReview.event.punch_type.toUpperCase()} ·{' '}
                  {formatDateTime(selectedReview.event.punch_time)}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                <InfoCard label={text('label_event_status')} value={<AttendanceStatusBadge status={selectedReview.event.status} />} />
                <InfoCard label={text('label_review_status')} value={<AttendanceStatusBadge status={selectedReview.review_status} />} />
                <InfoCard label={text('label_created_at')} value={formatDateTime(selectedReview.created_at)} />
              </div>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">{text('review_reason')}</label>
                  <textarea
                    value={reviewReason}
                    onChange={(e) => setReviewReason(e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    placeholder={text('review_reason_placeholder')}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">{text('review_notes')}</label>
                  <textarea
                    value={decisionNotes}
                    onChange={(e) => setDecisionNotes(e.target.value)}
                    rows={4}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    placeholder={text('review_notes_placeholder')}
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => onAction(selectedReview.id, 'approve', reviewReason, decisionNotes)}
                  disabled={actionLoadingId === selectedReview.id}
                  className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
                >
                  {actionLoadingId === selectedReview.id ? text('saving') : text('review_approve')}
                </button>
                <button
                  onClick={() => onAction(selectedReview.id, 'reject', reviewReason, decisionNotes)}
                  disabled={actionLoadingId === selectedReview.id}
                  className="px-4 py-2 rounded-lg bg-rose-600 text-white text-sm font-medium hover:bg-rose-700 disabled:opacity-50"
                >
                  {actionLoadingId === selectedReview.id ? text('saving') : text('review_reject')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const InfoCard: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="rounded-xl border border-slate-200 bg-white px-3 py-3">
    <div className="text-xs text-slate-500">{label}</div>
    <div className="text-sm font-medium text-slate-800 mt-1">{value || '-'}</div>
  </div>
)
