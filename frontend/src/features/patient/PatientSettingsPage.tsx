import {
  Cake, GraduationCap, Mail, Phone, Pencil, User,
} from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAuthStore } from '../../stores/authStore'
import { MocaPatientLayout } from '../../shared/components/layout/MocaPatientLayout'
import { getApiErrorMessage } from '../../shared/utils/apiError'
import { formatDateVi } from '../../shared/utils/format'
import { formatPhoneDisplay } from '../../shared/utils/phone'
import { useUpdatePatientProfile } from './usePatientQueries'

const inputClass =
  'stitch-input w-full h-11 px-4 bg-surface-container-lowest border border-outline-variant rounded-lg text-sm text-on-surface placeholder:text-outline'

export function PatientSettingsPage() {
  const user = useAuthStore((s) => s.user)
  const updateProfile = useUpdatePatientProfile()

  const [editing, setEditing] = useState(false)
  const [fullName, setFullName] = useState(user?.fullName ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [gender, setGender] = useState(user?.gender ?? '')
  const [dateOfBirth, setDateOfBirth] = useState(user?.dateOfBirth?.slice(0, 10) ?? '')
  const [educationYears, setEducationYears] = useState(
    user?.educationYears != null ? String(user.educationYears) : '',
  )
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const savedRef = useRef<HTMLParagraphElement>(null)
  const fullNameRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (saved) savedRef.current?.focus({ preventScroll: true })
  }, [saved])

  useEffect(() => {
    if (editing) fullNameRef.current?.focus({ preventScroll: true })
  }, [editing])

  const initials = user?.fullName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() ?? 'BN'

  const startEdit = () => {
    setFullName(user?.fullName ?? '')
    setEmail(user?.email ?? '')
    setGender(user?.gender ?? '')
    setDateOfBirth(user?.dateOfBirth?.slice(0, 10) ?? '')
    setEducationYears(user?.educationYears != null ? String(user.educationYears) : '')
    setError(null)
    setSaved(false)
    setEditing(true)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await updateProfile.mutateAsync({
        fullName: fullName.trim(),
        email: email.trim() || undefined,
        gender: gender || undefined,
        dateOfBirth: dateOfBirth || null,
        educationYears: educationYears ? Number(educationYears) : null,
      })
      setEditing(false)
      setSaved(true)
    } catch (err) {
      setSaved(false)
      setError(getApiErrorMessage(err, 'Không lưu được thông tin. Thử lại sau.'))
    }
  }

  return (
    <MocaPatientLayout title="Cài đặt">
      <div className="mx-auto w-full max-w-lg space-y-6">
        <section className="flex flex-col items-center space-y-4 pt-2 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <span className="text-3xl font-bold text-primary">{initials}</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-on-surface">{user?.fullName ?? 'Người bệnh'}</h2>
            <p className="text-sm text-on-surface-variant">Bệnh nhân</p>
          </div>
          {!editing && (
            <>
              <button
                type="button"
                onClick={startEdit}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-outline-variant px-4 py-2 text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <Pencil size={16} aria-hidden />
                Chỉnh sửa hồ sơ
              </button>
              {saved && (
                <p
                  ref={savedRef}
                  tabIndex={-1}
                  role="status"
                  className="text-sm font-medium text-primary"
                >
                  Đã lưu thông tin cá nhân.
                </p>
              )}
            </>
          )}
        </section>

        {editing ? (
          <form
            onSubmit={handleSave}
            className="space-y-4 rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-5 shadow-sm"
          >
            <div className="space-y-1">
              <label className="px-1 text-xs font-semibold uppercase tracking-wider text-outline" htmlFor="fullName">
                Họ và tên
              </label>
              <input
                id="fullName"
                ref={fullNameRef}
                className={inputClass}
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="px-1 text-xs font-semibold uppercase tracking-wider text-outline" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className={inputClass}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="px-1 text-xs font-semibold uppercase tracking-wider text-outline" htmlFor="gender">
                Giới tính
              </label>
              <select
                id="gender"
                className={inputClass}
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="">—</option>
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Khác">Khác</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="px-1 text-xs font-semibold uppercase tracking-wider text-outline" htmlFor="dob">
                Ngày sinh
              </label>
              <input
                id="dob"
                type="date"
                className={inputClass}
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="px-1 text-xs font-semibold uppercase tracking-wider text-outline" htmlFor="edu">
                Số năm học
              </label>
              <input
                id="edu"
                type="number"
                inputMode="numeric"
                min={0}
                max={30}
                className={inputClass}
                value={educationYears}
                onChange={(e) => setEducationYears(e.target.value)}
              />
            </div>
            {error && <p role="alert" className="text-sm text-error">{error}</p>}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSaved(false)
                  setEditing(false)
                }}
                className="min-h-11 flex-1 rounded-lg border border-outline-variant py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={updateProfile.isPending}
                aria-busy={updateProfile.isPending}
                className="min-h-11 flex-1 rounded-lg bg-primary py-2.5 text-sm font-medium text-on-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
              >
                {updateProfile.isPending ? 'Đang lưu…' : 'Lưu'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6 rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-5 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-primary/10 p-2.5">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 border-b border-outline-variant/10 pb-4">
                <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-outline">Email</p>
                <p className="text-base text-on-surface">{user?.email || 'Chưa có'}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-primary/10 p-2.5">
                <Phone className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 border-b border-outline-variant/10 pb-4">
                <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-outline">Số điện thoại</p>
                <p className="text-base text-on-surface">{formatPhoneDisplay(user?.phoneNumber)}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-surface-container p-2.5">
                  <User className="h-5 w-5 text-on-surface-variant" />
                </div>
                <div>
                  <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-outline">Giới tính</p>
                  <p className="text-base text-on-surface">{user?.gender || '—'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-primary-container/10 p-2.5">
                  <Cake className="h-5 w-5 text-primary-container" />
                </div>
                <div>
                  <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-outline">Ngày sinh</p>
                  <p className="text-base text-on-surface">
                    {user?.dateOfBirth ? formatDateVi(user.dateOfBirth) : '—'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-primary/10 p-2.5">
                <GraduationCap className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-outline">Học vấn</p>
                <p className="text-base text-on-surface">
                  {user?.educationYears != null ? `${user.educationYears} năm học` : '—'}
                </p>
              </div>
            </div>
          </div>
        )}

      </div>
    </MocaPatientLayout>
  )
}
