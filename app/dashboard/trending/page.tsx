'use client'
import { useState, useEffect } from 'react'
import { TrendingUp, RefreshCw, Zap, ExternalLink, Clock } from 'lucide-react'

interface TrendingItem {
  title: string
  source: string
  url: string
  score: number
}

const niches = ['tech', 'ai', 'business', 'fitness', 'food', 'gaming', 'finance', 'marketing']

export default function TrendingPage() {
  const [niche, setNiche] = useState('tech')
  const [items, setItems] = useState<TrendingItem[]>([])
  const [ideas, setIdeas] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [generatingIdeas, setGeneratingIdeas] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [lastFetched, setLastFetched] = useState<string>('')

  async function fetchTrending() {
    setLoading(true)
    try {
      const res = await fetch(`/api/trending?niche=${niche}`)
      const data = await res.json()
      setItems(data.items || [])
      setLastFetched(new Date().toLocaleTimeString())
    } catch {
      console.error('Failed to fetch trending')
    }
    setLoading(false)
  }

  async function generateIdeas() {
    if (selected.length === 0) return
    setGeneratingIdeas(true)
    setIdeas([])
    try {
      const res = await fetch('/api/generate/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ niche, topics: selected })
      })
      const data = await res.json()
      setIdeas(data.ideas || [])
    } catch {
      console.error('Failed to generate ideas')
    }
    setGeneratingIdeas(false)
  }

  useEffect(() => { fetchTrending() }, [niche])

  function toggleSelect(title: string) {
    setSelected(prev =>
      prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title].slice(0, 5)
    )
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2" style={{ color: 'var(--text)' }}>
            <TrendingUp size={20} style={{ color: 'var(--accent)' }} />
            Trending Now
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>
            Live from Google Trends, Reddit, Hacker News — no API keys needed
          </p>
        </div>
        <div className="flex items-center gap-2">
          {lastFetched && <span className="text-xs flex items-center gap-1" style={{ color: 'var(--muted)' }}><Clock size={11} /> {lastFetched}</span>}
          <button onClick={fetchTrending} disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border transition-all"
            style={{ borderColor: 'var(--border)', color: 'var(--muted)', background: 'var(--surface)' }}>
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* Niche selector */}
      <div className="flex gap-2 flex-wrap mb-6">
        {niches.map(n => (
          <button key={n} onClick={() => setNiche(n)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all border"
            style={{
              background: niche === n ? 'var(--accent)' : 'var(--surface)',
              borderColor: niche === n ? 'var(--accent)' : 'var(--border)',
              color: niche === n ? 'white' : 'var(--muted)'
            }}>{n}</button>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-4">
        {/* Trending list */}
        <div className="col-span-3 space-y-2">
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-16 rounded-xl animate-pulse" style={{ background: 'var(--surface)' }} />
            ))
          ) : items.length === 0 ? (
            <div className="text-center py-12" style={{ color: 'var(--muted)' }}>
              <p>No trends loaded yet</p>
            </div>
          ) : (
            items.map((item, i) => {
              const isSelected = selected.includes(item.title)
              return (
                <div key={i}
                  onClick={() => toggleSelect(item.title)}
                  className="p-3 rounded-xl border cursor-pointer transition-all"
                  style={{
                    background: isSelected ? 'var(--accent-glow)' : 'var(--surface)',
                    borderColor: isSelected ? 'var(--accent)' : 'var(--border)'
                  }}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{item.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs" style={{ color: 'var(--muted)' }}>{item.source}</span>
                        <div className="flex items-center gap-1">
                          <div className="h-1 rounded-full w-12" style={{ background: 'var(--border)' }}>
                            <div className="h-1 rounded-full" style={{ width: `${item.score}%`, background: 'var(--accent)' }} />
                          </div>
                          <span className="text-xs" style={{ color: 'var(--muted)' }}>{item.score}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {isSelected && <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'var(--accent)', color: 'white' }}>✓</span>}
                      <a href={item.url} target="_blank" rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        style={{ color: 'var(--muted)' }}>
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Ideas panel */}
        <div className="col-span-2">
          <div className="rounded-xl border p-4 sticky top-6" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <h3 className="text-sm font-medium mb-3" style={{ color: 'var(--text)' }}>
              Content Ideas
            </h3>
            {selected.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Select up to 5 trending topics on the left, then generate content ideas tailored to your niche.
              </p>
            ) : (
              <>
                <div className="mb-3 space-y-1">
                  {selected.map(t => (
                    <span key={t} className="text-xs block px-2 py-1 rounded truncate" style={{ background: 'var(--bg)', color: 'var(--accent)' }}>
                      ✓ {t}
                    </span>
                  ))}
                </div>
                <button onClick={generateIdeas} disabled={generatingIdeas}
                  className="w-full py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-40"
                  style={{ background: 'var(--accent)', color: 'white' }}>
                  {generatingIdeas ? <><RefreshCw size={13} className="animate-spin" /> Generating...</> : <><Zap size={13} /> Generate Ideas</>}
                </button>
              </>
            )}

            {ideas.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-xs font-medium mb-2" style={{ color: 'var(--muted)' }}>Content ideas for your niche:</p>
                {ideas.map((idea, i) => (
                  <div key={i} className="p-2 rounded-lg border cursor-pointer hover:border-indigo-500/40 transition-all"
                    style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}>
                    <p className="text-xs" style={{ color: 'var(--text)' }}>{idea}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
