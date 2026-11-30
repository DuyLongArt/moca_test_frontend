import { ArrowLeft, ArrowRight, MailCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getApiErrorMessage } from '../../shared/utils/apiError'
import { requestPasswordReset, type PasswordResetRole } from './auth.api'
import { AuthPageShell, authInputClass, authPrimaryBtn } from './AuthPageShell'

export function ForgotPasswordPage() {
  const [searchParams] = useSearchParams()
  const role: PasswordResetRole = searchParams.get('role') === 'patient' ? 'patient' : 'doctor'
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await requestPasswordReset(email.trim(), role)
      setSubmitted(true)
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Không gửi được liên kết đặt lại. Vui lòng thử lại sau.'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <AuthPageShell
        title="Kiểm tra email"
        subtitle="Nếu tài khoản tồn tại, liên kết đặt lại sẽ được gửi qua email."
      >
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <MailCheck size={44} className="text-primary" />
          <p role="status" className="text-sm text-on-surface-variant">
            Nếu tài khoản tồn tại, bạn sẽ nhận được liên kết đặt lại mật khẩu trong email.
            Liên kết có hiệu lực trong 30 phút.
          </p>
          <Link to={role === 'patient' ? '/entry' : '/login'} className={authPrimaryBtn}>
            <span>Về đăng nhập</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </AuthPageShell>
    )
  }

  return (
    <AuthPageShell
      title="Quên mật khẩu"
      subtitle={
        role === 'patient'
          ? 'Nhập email bệnh nhân để nhận liên kết đặt lại mật khẩu.'
          : 'Nhập email bác sĩ để nhận liên kết đặt lại mật khẩu.'
      }
    >
      <form className="flex flex-col space-y-3" onSubmit={handleSubmit}>
        <div className="flex flex-col space-y-1">
          <label className="px-1 text-sm font-medium text-on-surface-variant" htmlFor="reset-email">
            Email
          </label>
          <input
            id="reset-email"
            type="email"
            className={authInputClass}
            placeholder={role === 'patient' ? 'patient@example.com' : 'doctor@benhvien.vn'}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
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
          <span>{submitting ? 'Đang gửi…' : 'Gửi liên kết đặt lại'}</span>
          <ArrowRight size={18} />
        </button>
      </form>

      <div className="mt-4 text-center">
        <Link
          to={role === 'patient' ? '/entry' : '/login'}
          className="inline-flex items-center gap-1 text-sm text-on-surface-variant hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ArrowLeft size={16} />
          Về đăng nhập
        </Link>
      </div>
    </AuthPageShell>
  )
}
