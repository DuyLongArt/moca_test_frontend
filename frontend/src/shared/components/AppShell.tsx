import { LogOut } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import type { BreadcrumbCrumb } from '../lib/breadcrumbs'
import { MocaBreadcrumb } from './layout/MocaBreadcrumb'

type Props = {
  title: string
  children: ReactNode
  nav?: { to: string; label: string }[]
  breadcrumbs?: BreadcrumbCrumb[]
  fitViewport?: boolean
}

export function AppShell({
  title,
  children,
  nav = [],
  breadcrumbs,
  fitViewport = false,
}: Props) {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  useEffect(() => {
    document.title = `${title} | MoCA Việt`
  }, [title])

  return (
    <div className="app-shell bg-[var(--stitch-background)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-surface focus:outline-2 focus:outline-offset-2 focus:outline-primary"
      >
        Đi đến nội dung chính
      </a>
      <header className="shrink-0 border-b border-outline-variant/40 bg-surface/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              MoCA Việt
            </p>
            <h1 className="text-lg font-bold text-on-surface md:text-xl">{title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-on-surface-variant sm:inline">
              {user?.fullName}
            </span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm font-medium text-on-surface-variant hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <LogOut size={16} />
              Đăng xuất
            </button>
          </div>
        </div>
        {nav.length > 0 && (
          <nav
            aria-label="Điều hướng chính"
            className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 pb-2"
          >
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end
                className={({ isActive }) =>
                  [
                    'inline-flex min-h-11 items-center whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-on-surface-variant hover:bg-surface-container',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className={[
          'app-shell__main mx-auto w-full max-w-5xl px-4 py-4',
          fitViewport ? 'app-shell__main--center' : '',
        ].join(' ')}
      >
        <MocaBreadcrumb items={breadcrumbs} className="mb-3" />
        {children}
      </main>
    </div>
  )
}
