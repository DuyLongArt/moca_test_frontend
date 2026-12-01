import { useEffect, useRef } from 'react'
import { Mail, MapPin, Phone, Star } from 'lucide-react'
import { MocaPatientLayout } from '../../shared/components/layout/MocaPatientLayout'
import { QueryState } from '../../shared/components/QueryState'
import { getApiErrorMessage } from '../../shared/utils/apiError'
import { formatPhoneDisplay, normalizePhone, phoneDigitCount } from '../../shared/utils/phone'
import { useDoctorOptions, usePickClinician } from './usePatientQueries'

export function PatientDoctorsPage() {
  const { data: doctors = [], isLoading, error } = useDoctorOptions()
  const pickClinician = usePickClinician()
  const pickingId = pickClinician.isPending ? pickClinician.variables : null
  const statusRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (pickClinician.isSuccess) statusRef.current?.focus()
  }, [pickClinician.isSuccess])

  return (
    <MocaPatientLayout title="Bác sĩ của tôi">
      <p className="mb-3 shrink-0 text-sm text-on-surface-variant">
        Chọn bác sĩ phụ trách theo dõi kết quả MoCA của bạn.
      </p>
      {pickClinician.isError && (
        <p role="alert" className="mb-3 text-sm text-error">
          {getApiErrorMessage(pickClinician.error, 'Không chọn được bác sĩ. Vui lòng thử lại.')}
        </p>
      )}
      {pickClinician.isSuccess && (
        <p ref={statusRef} tabIndex={-1} role="status" className="mb-3 text-sm text-primary">
          Đã cập nhật bác sĩ phụ trách.
        </p>
      )}
      <QueryState
        isLoading={isLoading}
        error={error}
        isEmpty={doctors.length === 0}
        empty={
          <p className="py-8 text-center text-sm text-on-surface-variant">
            Chưa có bác sĩ để lựa chọn.
          </p>
        }
      >
        <div className="space-y-3">
          {doctors.map((d) => (
            <div
              key={d.id}
              className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
            >
              {/* Header */}
              <div className="flex items-start gap-3">
                <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary">
                  {d.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-on-surface">{d.name}</p>
                    {d.isCurrent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                        <Star size={10} aria-hidden />
                        Đang phụ trách
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-on-surface-variant">{d.specialty}</p>
                </div>
              </div>

              {/* Details */}
              <div className="mt-3 space-y-2 border-t border-outline-variant/50 pt-3 text-sm">
                {d.workplace && (
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <MapPin size={14} className="shrink-0" aria-hidden />
                    <span>{d.workplace}</span>
                  </div>
                )}
                {d.experience && (
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <Star size={14} className="shrink-0" aria-hidden />
                    <span>Kinh nghiệm: {d.experience}</span>
                  </div>
                )}
                {d.phone && phoneDigitCount(d.phone) > 0 && (
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <Phone size={14} className="shrink-0" aria-hidden />
                    <a
                      href={`tel:${normalizePhone(d.phone)}`}
                      className="!min-h-0 py-0 text-sm leading-none text-primary hover:underline break-all"
                    >
                      {formatPhoneDisplay(d.phone)}
                    </a>
                  </div>
                )}
                {d.email && (
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <Mail size={14} className="shrink-0" aria-hidden />
                    <a
                      href={`mailto:${d.email}`}
                      className="!min-h-0 py-0 text-sm leading-none text-primary hover:underline break-all"
                    >
                      {d.email}
                    </a>
                  </div>
                )}
              </div>

              <div className="mt-4 border-t border-outline-variant/50 pt-3">
                {d.isCurrent ? (
                  <p className="text-sm font-medium text-on-surface-variant">
                    Bác sĩ đang phụ trách bạn
                  </p>
                ) : (
                  <button
                    type="button"
                    disabled={pickingId !== null}
                    aria-busy={pickingId === d.id}
                    onClick={() => pickClinician.mutate(d.id)}
                    className="min-h-12 w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
                  >
                    {pickingId === d.id ? 'Đang chọn…' : 'Chọn bác sĩ này'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </QueryState>
    </MocaPatientLayout>
  )
}
