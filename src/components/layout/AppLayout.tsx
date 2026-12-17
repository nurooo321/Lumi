
import { NavLink, Outlet } from 'react-router-dom'
import {
  BookOpen,
  CalendarDays,
  Flame,
  Home,
  NotebookPen,
  Settings,
  Shirt,
} from 'lucide-react'
import { cn } from '../../lib/cn'

const NAV: {
  to: string
  label: string
  mobileLabel: string
  icon: typeof Home
  desktopOnly?: boolean
}[] = [
  { to: '/', label: 'Ana sayfa', mobileLabel: 'Ana sayfa', icon: Home },
  { to: '/takvim', label: 'Takvim', mobileLabel: 'Takvim', icon: CalendarDays },
  { to: '/notlar', label: 'Notlar', mobileLabel: 'Notlar', icon: NotebookPen },
  { to: '/aliskanliklar', label: 'Alışkanlıklar', mobileLabel: 'Seri', icon: Flame },
  { to: '/kitaplik', label: 'Kitaplığım', mobileLabel: 'Kitaplık', icon: BookOpen },
  // Telefonda alt menüye sığmadığı için Gardırop'a Ayarlar ve ana sayfadan ulaşılır.
  { to: '/gardırop', label: 'Gardırop', mobileLabel: 'Gardırop', icon: Shirt, desktopOnly: true },
  { to: '/ayarlar', label: 'Ayarlar', mobileLabel: 'Ayarlar', icon: Settings },
]

export function AppLayout() {
  return (
    <div className="min-h-svh overflow-x-hidden bg-cream">
      <div className="mx-auto flex min-h-svh max-w-6xl">

        {/* Masaüstü menüsü */}
        <aside className="sticky top-0 hidden h-svh w-56 shrink-0 flex-col gap-8 px-5 py-8 md:flex">
          <div>
            <p className="font-display text-2xl font-bold tracking-tight text-ink">
              Lumi
            </p>
            <p className="mt-1 text-xs text-muted">
              Kişisel ajandan
            </p>
          </div>

          <nav className="flex flex-col gap-1">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-blush/70 text-ink'
                      : 'text-muted hover:bg-cream-deep',
                  )
                }
              >
                <item.icon size={19} />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Ana içerik */}
        <main className="min-w-0 flex-1 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 sm:pt-7 md:px-8 md:pb-8 md:pt-8">

          {/* Mobil üst başlık */}
          <header className="mb-6 flex items-center justify-between md:hidden">
            <div>
              <p className="font-display text-2xl font-bold tracking-tight text-ink">
                Lumi
              </p>
              <p className="mt-0.5 text-xs text-muted">
                kişisel ajandan ♡
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blush/50 text-xl">
              🐱
            </div>
          </header>

          <Outlet />
        </main>
      </div>

      {/* Mobil alt menü */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 px-1.5 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(80,55,60,0.05)] backdrop-blur-lg md:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-around gap-0.5">
          {NAV.filter((item) => !item.desktopOnly).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-2 transition-colors',
                  isActive
                    ? 'bg-blush/40 text-accent'
                    : 'text-muted active:bg-cream-deep',
                )
              }
            >
              <item.icon size={20} strokeWidth={2} />
              <span className="whitespace-nowrap text-[9px] font-semibold min-[380px]:text-[10px]">
                {item.mobileLabel}
              </span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
