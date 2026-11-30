import type { AppointmentStatus } from '../types/session'

function parseDate(iso: string): Date | null {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDateVi(iso: string): string {
  const date = parseDate(iso)
  return date
    ? date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : '—'
}

export function formatDateTimeVi(iso: string): string {
  const date = parseDate(iso)
  return date
    ? `${date.toLocaleDateString('vi-VN')} · ${date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`
    : '—'
}

export function dateTimeAttr(iso: string): string | undefined {
  return parseDate(iso) ? iso : undefined
}

export function appointmentStatusVi(status: AppointmentStatus): string {
  const map = {
    SCHEDULED: 'Sắp tới',
    COMPLETED: 'Đã khám',
    CANCELLED: 'Đã hủy',
  }
  return map[status]
}
