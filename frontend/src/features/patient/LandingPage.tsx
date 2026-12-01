import {
  ArrowRight,
  BarChart3,
  Home,
  Menu,
  Stethoscope,
  UserRound,
  X,
} from 'lucide-react'
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { patientAuthStatus } from '../../features/auth/auth.api'
import { adoptDevRole, isDevAuthBypass } from '../../shared/lib/devAuth'
import { getApiErrorMessage } from '../../shared/utils/apiError'
import { validateVnPhone } from '../../shared/utils/phone'
import '../../styles/stitch-elderly.css'

/* LAYOUT: header | scroll body | footer | bottom nav | phone sheet (modal) */

const inputClass =
  'stitch-input w-full h-12 px-5 bg-surface-container-lowest border-2 border-outline rounded-xl text-lg text-on-surface placeholder:text-on-surface-variant'

const steps = [
  'Nhấn bắt đầu, nhập số điện thoại và mật khẩu.',
  'Làm từng phần — một câu hỏi mỗi màn hình.',
  'Xem kết quả sau khi bác sĩ chấm.',
]

export function LandingPage() {
  const navigate = useNavigate()
  const patientLogin = useAuthStore((s) => s.patientLogin)
  const patientSignup = useAuthStore((s) => s.patientSignup)
  const user = useAuthStore((s) => s.user)
  const [menuOpen, setMenuOpen] = useState(false)
  const [phoneOpen, setPhoneOpen] = useState(false)
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const sheetTriggerRef = useRef<HTMLElement | null>(null)
  const sheetRef = useRef<HTMLFormElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    document.title = 'Đánh giá MoCA | MoCA Việt'
  }, [])

  const phoneCheck = validateVnPhone(phone)

  const openPhoneSheet = () => {
    if (document.activeElement instanceof HTMLElement) {
      sheetTriggerRef.current = document.activeElement
    }
    setPhoneOpen(true)
    setError(null)
  }

  useEffect(() => {
    if (phoneOpen || !sheetTriggerRef.current) return
    sheetTriggerRef.current.focus()
    sheetTriggerRef.current = null
  }, [phoneOpen])

  useEffect(() => {
    if (!menuOpen) return
    const closeOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target
      if (
        target instanceof Node &&
        !menuRef.current?.contains(target) &&
        !menuButtonRef.current?.contains(target)
      ) {
        setMenuOpen(false)
      }
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    document.addEventListener('pointerdown', closeOnOutsidePointer)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  const handleContinue = async () => {
    if (!phoneCheck.ok) {
      setError('message' in phoneCheck ? phoneCheck.message : 'Số điện thoại không hợp lệ')
      return
    }
    if (password.length < 8) {
      setError('Mật khẩu tối thiểu 8 ký tự.')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      const status = await patientAuthStatus(phoneCheck.normalized)
      if (status.hasPassword) {
        await patientLogin(phoneCheck.normalized, password)
      } else {
        if (!email.trim() || !fullName.trim()) {
          setError('Nhập họ tên và email để tạo mật khẩu lần đầu.')
          return
        }
        await patientSignup({
          phone: phoneCheck.normalized,
          email: email.trim(),
          fullName: fullName.trim(),
          password,
        })
      }
      navigate('/patient')
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Không đăng nhập được. Kiểm tra thông tin hoặc thử lại sau.'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  const goDoctor = () => {
    if (isDevAuthBypass()) {
      adoptDevRole('DOCTOR')
      navigate('/clinician')
      return
    }
    if (user?.role === 'DOCTOR') navigate('/clinician')
    else navigate('/login')
  }

  const goReports = () => {
    if (user) navigate('/patient/results')
    else openPhoneSheet()
  }

  const goProfile = () => {
    if (user) navigate('/patient/settings')
    else openPhoneSheet()
  }

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    mainRef.current?.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  const handleSheetKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      setPhoneOpen(false)
      return
    }
    if (e.key !== 'Tab' || !sheetRef.current) return
    const focusable = Array.from(
      sheetRef.current.querySelectorAll<HTMLElement>(
        'input:not([disabled]), button:not([disabled]), a[href]',
      ),
    )
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (!first || !last) return
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <div className="app-shell elderly-layout bg-background text-on-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-surface focus:outline-2 focus:outline-offset-2 focus:outline-primary"
      >
        Đi đến nội dung chính
      </a>
      {/* ── HEADER ── */}
      <header className="relative z-40 flex h-28 shrink-0 items-center justify-between border-b border-outline-variant bg-surface px-[var(--stitch-margin-mobile)]">
        <img
          src="/moca-viet-logo.png"
          alt="MoCA Việt"
          width={1024}
          height={1024}
          fetchPriority="high"
          decoding="async"
          className="h-20 w-auto object-contain"
        />
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="flex h-12 w-12 items-center justify-center rounded-xl text-on-surface-variant hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
          aria-expanded={menuOpen}
          aria-controls="landing-menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        {menuOpen && (
          <div
            id="landing-menu"
            ref={menuRef}
            className="absolute right-[var(--stitch-margin-mobile)] top-full mt-1 w-52 rounded-xl border border-outline-variant bg-surface-container-lowest py-2 shadow-lg"
          >
            <button
              type="button"
              onClick={() => { setMenuOpen(false); navigate('/login') }}
              className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-medium text-on-surface hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Stethoscope size={18} className="text-primary" />
              Đăng nhập bác sĩ
            </button>
          </div>
        )}
      </header>

      {/* ── SCROLL BODY ── */}
      <main
        ref={mainRef}
        id="main-content"
        tabIndex={-1}
        className="app-shell__main overflow-y-auto pb-24"
      >
        {/* Hero — flat, no nested card */}
        <section className="px-[var(--stitch-margin-mobile)] pt-8 pb-6">
          <h1 className="text-3xl font-bold leading-tight text-on-surface sm:text-4xl">
            Thang đánh giá nhận thức MoCA
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-on-surface-variant">
            Làm bài kiểm tra tại nhà — miễn phí, kết quả do bác sĩ chấm.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary">
              {steps.length} bước đơn giản
            </span>
            <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-900">
              Miễn phí · bác sĩ chấm
            </span>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:max-w-md">
            <button
              type="button"
              onClick={openPhoneSheet}
              className="flex h-14 min-h-12 items-center justify-center rounded-xl bg-primary text-base font-bold text-on-primary transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Bắt đầu kiểm tra
            </button>
            <button
              type="button"
              onClick={goDoctor}
              className="hidden h-14 min-h-12 items-center justify-center rounded-xl border-2 border-primary text-base font-bold text-primary transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:flex"
            >
              Bác sĩ
            </button>
          </div>
        </section>

        {/* How to — simple numbered list */}
        <section className="border-t border-outline-variant px-[var(--stitch-margin-mobile)] py-8">
          <h2 className="text-lg font-bold text-on-surface">Cách làm</h2>
          <ol className="mt-4 space-y-3 text-base text-on-surface-variant">
            {steps.map((step, i) => (
              <li key={step} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </section>

        <footer className="px-[var(--stitch-margin-mobile)] py-6 text-center text-xs text-on-surface-variant">
          &copy; {new Date().getFullYear()} MoCA Việt
        </footer>
      </main>

      {/* ── BOTTOM NAV (landing) ── */}
      <nav aria-label="Điều hướng chính" className="fixed bottom-0 z-40 flex w-full items-center justify-around border-t border-outline-variant bg-surface px-2 py-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom,0px))] md:hidden">
        <button
          type="button"
          onClick={scrollToTop}
          className="flex flex-col items-center justify-center rounded-xl bg-primary/10 px-4 py-1.5 text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Home size={22} />
          <span className="text-xs font-medium">Trang chủ</span>
        </button>
        <button
          type="button"
          onClick={goDoctor}
          className="flex flex-col items-center justify-center rounded-xl px-4 py-1.5 text-on-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Stethoscope size={22} />
          <span className="text-xs">Bác sĩ</span>
        </button>
        <button
          type="button"
          onClick={goReports}
          className="flex flex-col items-center justify-center rounded-xl px-4 py-1.5 text-on-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <BarChart3 size={22} />
          <span className="text-xs">Kết quả</span>
        </button>
        <button
          type="button"
          onClick={goProfile}
          className="flex flex-col items-center justify-center rounded-xl px-4 py-1.5 text-on-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <UserRound size={22} />
          <span className="text-xs">Hồ sơ</span>
        </button>
      </nav>

      {/* ── PHONE LOGIN SHEET ── */}
      {phoneOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 px-[var(--stitch-margin-mobile)] py-6"
          onKeyDown={handleSheetKeyDown}
        >
          <button
            type="button"
            className="absolute inset-0"
            aria-label="Đóng"
            tabIndex={-1}
            onClick={() => setPhoneOpen(false)}
          />
          <form
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="landing-sheet-title"
            aria-describedby="landing-sheet-help"
            onSubmit={(e) => { e.preventDefault(); handleContinue() }}
            className="relative my-auto w-full max-w-lg shrink-0 rounded-3xl border border-outline-variant bg-surface-container-lowest p-6 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 id="landing-sheet-title" className="text-xl font-bold text-on-surface">Định danh bệnh nhân</h3>
              <button
                type="button"
                onClick={() => setPhoneOpen(false)}
                className="flex h-12 w-12 items-center justify-center rounded-xl text-on-surface-variant hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                aria-label="Đóng"
              >
                <X size={20} />
              </button>
            </div>
            <p id="landing-sheet-help" className="text-sm text-on-surface-variant">
              Nhập số điện thoại và mật khẩu để bắt đầu bài đánh giá MoCA.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="landing-phone" className="mb-2 block text-sm font-semibold text-on-surface">
                  Số điện thoại
                </label>
                <input
                  id="landing-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  className={inputClass}
                  placeholder="0901234567"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value)
                    setError(null)
                  }}
                  required
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="landing-password" className="mb-2 block text-sm font-semibold text-on-surface">
                  Mật khẩu
                </label>
                <input
                  id="landing-password"
                  type="password"
                  autoComplete="current-password"
                  className={inputClass}
                  placeholder="Tối thiểu 8 ký tự"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError(null)
                  }}
                  minLength={8}
                  required
                />
              </div>
              <div>
                <label htmlFor="landing-full-name" className="mb-2 block text-sm font-semibold text-on-surface">
                  Họ tên <span className="font-normal text-on-surface-variant">(khi tạo mới)</span>
                </label>
                <input
                  id="landing-full-name"
                  type="text"
                  autoComplete="name"
                  className={inputClass}
                  placeholder="Nguyễn Văn A"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value)
                    setError(null)
                  }}
                />
              </div>
              <div>
                <label htmlFor="landing-email" className="mb-2 block text-sm font-semibold text-on-surface">
                  Email <span className="font-normal text-on-surface-variant">(khi tạo mới)</span>
                </label>
                <input
                  id="landing-email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className={inputClass}
                  placeholder="patient@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setError(null)
                  }}
                />
              </div>
            </div>
            {error && (
              <p className="mt-3 text-sm text-error" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-base font-bold text-on-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
            >
              {submitting ? 'Đang xử lý…' : 'Bắt đầu đánh giá'}
              <ArrowRight size={20} />
            </button>
            <button
              type="button"
              onClick={() => {
                setPhoneOpen(false)
                navigate('/forgot-password?role=patient')
              }}
              className="mt-4 w-full text-center text-sm text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Quên mật khẩu?
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
