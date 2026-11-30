import { useState } from 'react'
import { MocaPatientLayout } from '../../shared/components/layout/MocaPatientLayout'
import { EmptyTestsState } from '../../shared/components/layout/EmptyTestsState'
import { QueryState } from '../../shared/components/QueryState'
import { useUiStore, type ResultsFilter } from '../../stores/uiStore'
import { useAuthStore } from '../../stores/authStore'
import { dateTimeAttr, formatDateVi } from '../../shared/utils/format'
import { usePatientSessions } from './usePatientQueries'
import { PatientResultsSummary } from './PatientResultsSummary'
import type { SessionStatus } from '../../shared/types/session'

const FILTERS: { id: ResultsFilter; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'pending', label: 'Chờ duyệt' },
  { id: 'final', label: 'Đã duyệt' },
]

const STATUS_LABELS: Record<SessionStatus, string> = {
  IN_PROGRESS: 'Đang làm',
  PENDING_REVIEW: 'Chờ duyệt',
  FINALIZED: 'Đã duyệt',
}

const STATUS_STYLES: Record<SessionStatus, string> = {
  IN_PROGRESS: 'bg-surface-container text-on-surface-variant',
  PENDING_REVIEW: 'bg-amber-100 text-amber-900',
  FINALIZED: 'bg-primary/10 text-primary',
}

export function PatientResultsPage() {
  const { data = [], isLoading, error } = usePatientSessions()
  const filter = useUiStore((s) => s.patientResultsFilter)
  const setFilter = useUiStore((s) => s.setPatientResultsFilter)
  const patientName = useAuthStore((s) => s.user?.fullName)

  const counts: Record<ResultsFilter, number> = {
    all: data.length,
    pending: data.filter((s) => s.status === 'PENDING_REVIEW').length,
    final: data.filter((s) => s.status === 'FINALIZED').length,
  }

  const filtered = data.filter((r) => {
    if (filter === 'pending') return r.status === 'PENDING_REVIEW'
    if (filter === 'final') return r.status === 'FINALIZED'
    return true
  })

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const activeSession =
    filtered.find((s) => s.id === selectedId) ??
    filtered.find((s) => s.status === 'FINALIZED') ??
    filtered[0]

  return (
    <MocaPatientLayout title="Kết quả">
      <div
        role="group"
        aria-label="Lọc kết quả"
        className="sticky top-0 z-10 -mx-1 mb-3 flex shrink-0 flex-wrap gap-2 bg-surface py-1"
      >
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => {
              setFilter(f.id)
              setSelectedId(null)
            }}
            className={[
              'rounded-full px-3 py-1 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              filter === f.id
                ? 'bg-primary text-on-primary'
                : 'border border-outline-variant bg-surface-container-lowest text-on-surface-variant',
            ].join(' ')}
          >
            {f.label}
            <span className="ml-1 text-xs opacity-75">({counts[f.id]})</span>
          </button>
        ))}
      </div>

      <QueryState
        isLoading={isLoading}
        error={error}
        isEmpty={filtered.length === 0}
        empty={
          data.length === 0 ? (
            <EmptyTestsState />
          ) : (
            <p className="py-8 text-center text-sm text-on-surface-variant">
              Không có bài nào theo bộ lọc này. Chọn “Tất cả” để xem lại.
            </p>
          )
        }
      >
        {activeSession && (
          <>
            {filtered.length > 1 && (
              <>
                <p className="mb-2 text-sm text-on-surface-variant">
                  Chạm ngày để xem từng bài · vuốt để xem thêm.
                </p>
                <div
                  role="group"
                  aria-label="Chọn phiên làm bài"
                  className="mb-3 flex shrink-0 gap-2 overflow-x-auto pb-1"
                >
                  {filtered.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={s.id === activeSession.id}
                      onClick={() => setSelectedId(s.id)}
                      className={[
                        'shrink-0 rounded-lg border px-3 py-1.5 text-left text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                        s.id === activeSession.id
                          ? 'border-primary bg-primary-fixed text-on-primary-fixed-variant'
                          : 'border-outline-variant bg-surface-container-lowest hover:border-primary/40',
                      ].join(' ')}
                    >
                      <time className="font-medium" dateTime={dateTimeAttr(s.submittedAt)}>
                        {formatDateVi(s.submittedAt)}
                      </time>
                      <span className="ml-2 opacity-70">
                        {s.finalScore ?? s.provisionalScore ?? '—'}/30
                      </span>
                      <span
                        className={`ml-2 rounded-full px-1.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[s.status]}`}
                      >
                        {STATUS_LABELS[s.status]}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
            <PatientResultsSummary
              key={activeSession.id}
              session={activeSession}
              patientName={patientName ?? undefined}
            />
          </>
        )}
      </QueryState>
    </MocaPatientLayout>
  )
}
