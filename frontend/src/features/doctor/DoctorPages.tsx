import { AlertCircle, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../../shared/components/AppShell'
import { GlassCard } from '../../shared/components/GlassCard'
import { QueryState } from '../../shared/components/QueryState'
import { formatDateVi } from '../../shared/utils/format'
import { useDoctorPatients, useDoctorReviews } from './useDoctorQueries'

const DOCTOR_NAV = [
  { to: '/clinician', label: 'Tổng quan' },
  { to: '/clinician/patients', label: 'Bệnh nhân' },
]

export function DoctorDashboardPage() {
  const { data: reviews = [], isLoading, error } = useDoctorReviews()
  const {
    data: patients = [],
    isLoading: patientsLoading,
    error: patientsError,
  } = useDoctorPatients()

  return (
    <AppShell title="Bác sĩ" nav={DOCTOR_NAV}>
      <div className="mb-4 grid shrink-0 gap-3 sm:grid-cols-2">
        <GlassCard>
          <p className="text-sm text-on-surface-variant">Chờ duyệt</p>
          <p className="text-3xl font-bold text-amber-600">
            {isLoading ? '…' : error ? '—' : reviews.length}
          </p>
        </GlassCard>
        <GlassCard>
          <p className="text-sm text-on-surface-variant">Bệnh nhân</p>
          <p className="text-3xl font-bold text-primary">
            {patientsLoading ? '…' : patientsError ? '—' : patients.length}
          </p>
        </GlassCard>
      </div>

      <h2 className="mb-2 flex shrink-0 items-center gap-2 text-base font-bold text-on-surface">
        <AlertCircle size={20} className="text-amber-600" aria-hidden />
        Hàng chờ chấm điểm
      </h2>

      <QueryState
        isLoading={isLoading}
        error={error}
        isEmpty={reviews.length === 0}
        empty={
          <p className="py-8 text-center text-sm text-on-surface-variant">
            Không có bài nào chờ duyệt.
          </p>
        }
      >
        <div className="space-y-2">
          {reviews.map((item) => (
            <GlassCard
              key={item.id}
              className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-bold text-on-surface">{item.patientName}</p>
                <p className="text-sm text-on-surface-variant">
                  Nộp {formatDateVi(item.submittedAt)} · Điểm tạm{' '}
                  {item.provisionalScore}/30
                </p>
              </div>
              <Link
                to={`/clinician/reviews/${item.id}`}
                className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-primary px-4 py-2 text-center text-sm font-bold text-on-primary hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Chấm điểm
              </Link>
            </GlassCard>
          ))}
        </div>
      </QueryState>
    </AppShell>
  )
}

export function DoctorPatientsPage() {
  const { data: patients = [], isLoading, error } = useDoctorPatients()

  return (
    <AppShell title="Bệnh nhân chỉ định" nav={DOCTOR_NAV}>
      <div className="mb-4 flex items-center gap-2 text-on-surface-variant">
        <Users size={18} />
        <span>Danh sách bệnh nhân được gán cho bạn</span>
      </div>
      <QueryState
        isLoading={isLoading}
        error={error}
        isEmpty={patients.length === 0}
        empty={
          <p className="py-8 text-center text-sm text-on-surface-variant">
            Chưa có bệnh nhân được gán cho bạn.
          </p>
        }
      >
        <div className="space-y-3">
          {patients.map((p) => (
            <GlassCard key={p.id}>
              <p className="font-bold text-on-surface">{p.name}</p>
              <p className="text-sm text-on-surface-variant">
                Lần test gần nhất: {formatDateVi(p.lastTestAt)} · {p.lastScoreLabel}
                /30
              </p>
            </GlassCard>
          ))}
        </div>
      </QueryState>
    </AppShell>
  )
}
