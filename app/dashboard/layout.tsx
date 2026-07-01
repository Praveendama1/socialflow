'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, TrendingUp, CalendarDays,
  Youtube, Users, Settings, Zap, Radio
} from 'lucide-react'

const nav = [
  { href: '/dashboard',           label: 'Overview',   icon: LayoutDashboard },
  { href: '/dashboard/trending',  label: 'Trending',   icon: TrendingUp },
  { href: '/dashboard/youtube',   label: 'YouTube AI', icon: Youtube },
  { href: '/dashboard/queue',     label: 'Queue',      icon: CalendarDays },
  { href: '/dashboard/accounts',  label: 'Accounts',   icon: Users },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 flex flex-col border-r" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        {/* Logo */}
        <div className="px-4 py-5 border-b flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
            <Zap size={14} className="text-white" />
          </div>
          <span className="font-semibold text-sm" style={{ color: 'var(--text)' }}>SocialFlow</span>
          <span className="text-xs px-1.5 py-0.5 rounded ml-auto" style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>YOU</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 space-y-0.5">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = path === href || (href !== '/dashboard' && path.startsWith(href))
            return (
              <Link key={href} href={href}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all"
                style={{
                  background: active ? 'var(--accent-glow)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--muted)'
                }}>
                <Icon size={15} />
                {label}
              </Link>
            )
          })}
        </nav>

        {/* AI Status */}
        <div className="px-3 py-3 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg" style={{ background: '#0f1a0f' }}>
            <Radio size={12} style={{ color: '#4ade80' }} />
            <span className="text-xs" style={{ color: '#4ade80' }}>AI Ready</span>
          </div>
          <p className="text-xs mt-1.5 px-2" style={{ color: 'var(--muted)' }}>
            Local Ollama · No cloud
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
