import { BarChart3, ClipboardList, Stethoscope, Users } from 'lucide-react'
import { AppShell } from '../../shared/components/AppShell'
import { GlassCard } from '../../shared/components/GlassCard'
import { QueryState } from '../../shared/components/QueryState'
import { useAdminDoctors, useAdminStats } from './useAdminQueries'

const ADMIN_NAV = [
  { to: '/admin', label: 'Tổng quan' },
  { to: '/admin/clinicians', label: 'Bác sĩ' },
]

export function AdminDashboardPage() {
  const { data: stats, isLoading, error } = useAdminStats()

  const cards = stats
    ? [
        { label: 'Bác sĩ', value: stats.doctorCount, icon: Stethoscope },
        { label: 'Bệnh nhân', value: stats.patientCount, icon: Users },
        { label: 'Chờ duyệt', value: stats.pendingReviews, icon: ClipboardList },
        { label: 'Test tháng này', value: stats.testsThisMonth, icon: BarChart3 },
      ]
    : []

  return (
    <AppShell title="Quản trị" nav={ADMIN_NAV}>
      <QueryState
        isLoading={isLoading}
        error={error}
        isEmpty={!stats}
        empty={
          <p className="py-8 text-center text-sm text-on-surface-variant">
            Chưa có số liệu thống kê.
          </p>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((stat) => (
            <GlassCard key={stat.label}>
              <stat.icon size={20} className="text-primary" />
              <p className="mt-2 text-sm text-on-surface-variant">{stat.label}</p>
              <p className="text-3xl font-bold text-on-surface">{stat.value}</p>
            </GlassCard>
          ))}
        </div>
      </QueryState>
    </AppShell>
  )
}

export function AdminDoctorsPage() {
  const { data: doctors = [], isLoading, error } = useAdminDoctors()

  return (
    <AppShell title="Quản lý bác sĩ" nav={ADMIN_NAV}>
      <QueryState
        isLoading={isLoading}
        error={error}
        isEmpty={doctors.length === 0}
        empty={
          <p className="py-8 text-center text-sm text-on-surface-variant">
            Chưa có bác sĩ nào.
          </p>
        }
      >
        <div className="space-y-3">
          {doctors.map((d) => (
            <GlassCard key={d.id} className="flex justify-between gap-4">
              <div>
                <p className="font-bold text-on-surface">{d.name}</p>
                <p className="text-sm text-on-surface-variant">
                  {d.specialty} · {d.patientCount} bệnh nhân
                </p>
              </div>
              <span
                className={`self-start rounded-full px-3 py-1 text-xs font-semibold ${
                  d.active
                    ? 'bg-primary/10 text-primary'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                {d.active ? 'Hoạt động' : 'Tắt'}
              </span>
            </GlassCard>
          ))}
        </div>
      </QueryState>
    </AppShell>
  )
}
