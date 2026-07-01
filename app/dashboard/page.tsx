'use client'
import { useState } from 'react'
import Link from 'next/link'
import { TrendingUp, Youtube, CalendarDays, Zap, ArrowRight, Clock } from 'lucide-react'

export default function DashboardPage() {
  const [niche, setNiche] = useState('')
  const [topic, setTopic] = useState('')
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState<{ youtube?: string; instagram?: string; facebook?: string } | null>(null)
  const [error, setError] = useState('')

  async function handleGenerate() {
    if (!topic.trim()) return
    setGenerating(true)
    setError('')
    setGenerated(null)
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, niche })
      })
      const data = await res.json()
      if (data.error) setError(data.error)
      else setGenerated(data)
    } catch {
      setError('Generation failed. Make sure Ollama is running: ollama serve')
    }
    setGenerating(false)
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text)' }}>Good morning 👋</h1>
        <p style={{ color: 'var(--muted)' }}>Your personal content OS. Zero cloud, all yours.</p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { href: '/dashboard/trending', icon: TrendingUp, label: "What's trending", desc: 'See viral topics right now', color: '#f59e0b' },
          { href: '/dashboard/youtube', icon: Youtube,    label: 'YouTube → Posts', desc: 'Paste URL, get 3 posts',   color: '#ef4444' },
          { href: '/dashboard/queue',   icon: CalendarDays, label: 'My queue',      desc: 'Posts ready to publish', color: '#6366f1' },
        ].map(({ href, icon: Icon, label, desc, color }) => (
          <Link key={href} href={href}
            className="p-4 rounded-xl border transition-all hover:border-indigo-500/40 group"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3" style={{ background: color + '22' }}>
              <Icon size={16} style={{ color }} />
            </div>
            <p className="text-sm font-medium mb-0.5" style={{ color: 'var(--text)' }}>{label}</p>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>{desc}</p>
          </Link>
        ))}
      </div>

      {/* Quick generate */}
      <div className="rounded-xl border p-5 mb-6" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 mb-4">
          <Zap size={16} style={{ color: 'var(--accent)' }} />
          <h2 className="text-sm font-medium" style={{ color: 'var(--text)' }}>Quick Generate</h2>
          <span className="text-xs ml-auto" style={{ color: 'var(--muted)' }}>Generates for all 3 platforms at once</span>
        </div>
        <div className="flex gap-2 mb-3">
          <input
            value={topic}
            onChange={e => setTopic(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleGenerate()}
            placeholder="Topic or idea (e.g. 'AI is changing content creation')"
            className="flex-1 px-3 py-2 rounded-lg text-sm border outline-none focus:border-indigo-500/60"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
          />
          <input
            value={niche}
            onChange={e => setNiche(e.target.value)}
            placeholder="Your niche (optional)"
            className="w-36 px-3 py-2 rounded-lg text-sm border outline-none focus:border-indigo-500/60"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
          />
          <button
            onClick={handleGenerate}
            disabled={generating || !topic.trim()}
            className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all disabled:opacity-40"
            style={{ background: 'var(--accent)', color: 'white' }}>
            {generating ? <><Clock size={14} className="animate-spin" /> Generating...</> : <><Zap size={14} /> Generate</>}
          </button>
        </div>

        {error && <p className="text-xs text-red-400 mt-2">{error}</p>}

        {generated && (
          <div className="mt-4 space-y-3">
            {(['youtube', 'instagram', 'facebook'] as const).map(platform => (
              generated[platform] && (
                <div key={platform} className="rounded-lg border p-3" style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium capitalize px-2 py-0.5 rounded" style={{
                      background: platform === 'youtube' ? '#ef444422' : platform === 'instagram' ? '#ec489922' : '#3b82f622',
                      color: platform === 'youtube' ? '#ef4444' : platform === 'instagram' ? '#ec4899' : '#3b82f6'
                    }}>{platform}</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(generated[platform] || '')}
                      className="text-xs" style={{ color: 'var(--muted)' }}>Copy</button>
                  </div>
                  <p className="text-xs whitespace-pre-wrap" style={{ color: 'var(--text)' }}>
                    {(generated[platform] || '').slice(0, 300)}{(generated[platform] || '').length > 300 ? '...' : ''}
                  </p>
                </div>
              )
            ))}
            <div className="flex justify-end">
              <Link href="/dashboard/queue" className="text-xs flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                Save to queue <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Setup guide */}
      <div className="rounded-xl border p-5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <h2 className="text-sm font-medium mb-3" style={{ color: 'var(--text)' }}>Setup checklist</h2>
        <div className="space-y-2">
          {[
            { label: 'Install Ollama for free local AI', cmd: 'brew install ollama && ollama pull llama3.2', done: false },
            { label: 'Connect YouTube account', href: '/dashboard/accounts', done: false },
            { label: 'Connect Instagram account', href: '/dashboard/accounts', done: false },
            { label: 'Connect Facebook account', href: '/dashboard/accounts', done: false },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 text-sm" style={{ color: 'var(--muted)' }}>
              <div className="w-4 h-4 rounded border flex-shrink-0" style={{ borderColor: 'var(--border)' }} />
              <span>{item.label}</span>
              {item.cmd && <code className="text-xs px-2 py-0.5 rounded ml-auto" style={{ background: 'var(--bg)', color: 'var(--accent)' }}>{item.cmd}</code>}
              {item.href && <Link href={item.href} className="text-xs ml-auto" style={{ color: 'var(--accent)' }}>Connect →</Link>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
