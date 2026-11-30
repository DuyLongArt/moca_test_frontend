import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getApiErrorMessage } from '../../shared/utils/apiError'
import { resetPassword, type PasswordResetRole } from './auth.api'
import { AuthPageShell, authInputClass, authPrimaryBtn } from './AuthPageShell'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''
  const role: PasswordResetRole = searchParams.get('role') === 'patient' ? 'patient' : 'doctor'

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!token) {
      setError('Liên kết đặt lại không hợp lệ. Vui lòng yêu cầu liên kết mới.')
      return
    }
    if (password.length < 8) {
      setError('Mật khẩu tối thiểu 8 ký tự.')
      return
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.')
      return
    }

    setSubmitting(true)
    try {
      await resetPassword(token, password, role)
      setDone(true)
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          'Không đặt lại được mật khẩu. Liên kết có thể đã hết hạn hoặc đã được dùng.',
        ),
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <AuthPageShell title="Đặt lại mật khẩu" subtitle="Mật khẩu đã được cập nhật.">
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <CheckCircle2 size={44} className="text-primary" />
          <p role="status" className="text-sm text-on-surface-variant">
            Bạn có thể đăng nhập bằng mật khẩu mới.
          </p>
          <Link to={role === 'patient' ? '/entry' : '/login'} className={authPrimaryBtn}>
            <span>Đăng nhập</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </AuthPageShell>
    )
  }

  return (
    <AuthPageShell
      title="Đặt lại mật khẩu"
      subtitle={
        role === 'patient'
          ? 'Chọn mật khẩu mới cho tài khoản bệnh nhân của bạn.'
          : 'Chọn mật khẩu mới cho tài khoản bác sĩ của bạn.'
      }
    >
      <form className="flex flex-col space-y-3" onSubmit={handleSubmit}>
        <div className="flex flex-col space-y-1">
          <label className="px-1 text-sm font-medium text-on-surface-variant" htmlFor="new-password">
            Mật khẩu mới
          </label>
          <div className="relative">
            <input
              id="new-password"
              type={showPassword ? 'text' : 'password'}
              className={authInputClass}
              style={{ paddingRight: '4rem' }}
              placeholder="Tối thiểu 8 ký tự"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
            <button
              type="button"
              className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-on-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <div className="flex flex-col space-y-1">
          <label className="px-1 text-sm font-medium text-on-surface-variant" htmlFor="confirm-password">
            Xác nhận mật khẩu
          </label>
          <input
            id="confirm-password"
            type={showPassword ? 'text' : 'password'}
            className={authInputClass}
            placeholder="Nhập lại mật khẩu mới"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
        </div>

        {error && (
          <p className="text-sm text-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className={`w-full ${authPrimaryBtn}`}
        >
          <span>{submitting ? 'Đang lưu…' : 'Đặt lại mật khẩu'}</span>
          <ArrowRight size={18} />
        </button>
      </form>

      <div className="mt-4 text-center">
        <Link
          to={role === 'patient' ? '/forgot-password?role=patient' : '/forgot-password'}
          className="inline-flex items-center gap-1 text-sm text-on-surface-variant hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ArrowLeft size={16} />
          Yêu cầu liên kết mới
        </Link>
      </div>
    </AuthPageShell>
  )
}
