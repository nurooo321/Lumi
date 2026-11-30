import { NavLink, Outlet } from 'react-router-dom'
import { CalendarDays, Home, NotebookPen, Settings, Shirt } from 'lucide-react'
import { cn } from '../../lib/cn'

const NAV = [
  { to: '/', label: 'Ana sayfa', icon: Home },
  { to: '/takvim', label: 'Takvim', icon: CalendarDays },
  { to: '/notlar', label: 'Notlar', icon: NotebookPen },
  { to: '/gardırop', label: 'Gardırop', icon: Shirt },
  { to: '/ayarlar', label: 'Ayarlar', icon: Settings },
]

export function AppLayout() {
  return (
    <div className="min-h-svh bg-cream">
      <div className="mx-auto flex min-h-svh max-w-6xl">
        <aside className="sticky top-0 hidden h-svh w-56 shrink-0 flex-col gap-8 px-5 py-8 md:flex">
          <div>
            <p className="font-display text-2xl font-bold tracking-tight text-ink">Lumi</p>
            <p className="mt-1 text-xs text-muted">senin yumuşak köşen</p>
          </div>
          <nav className="flex flex-col gap-1">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition',
                    isActive ? 'bg-blush/70 text-ink' : 'text-muted hover:bg-cream-deep',
                  )
                }
              >
                <item.icon size={18} />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-8 md:pt-8">
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 px-2 py-2 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-lg justify-between">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 flex-col items-center gap-1 rounded-2xl py-1 text-[10px] font-semibold',
                  isActive ? 'text-accent' : 'text-muted',
                )
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
