'use client'
import { useState } from 'react'
import { Youtube, Zap, Copy, Check, RefreshCw, ArrowRight } from 'lucide-react'

interface GeneratedContent {
  youtube: string
  instagram: string
  facebook: string
  hook: string
  keypoints: string[]
  title: string
}

const platformColors: Record<string, string> = {
  youtube: '#ef4444',
  instagram: '#ec4899',
  facebook: '#3b82f6'
}

export default function YouTubePage() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [content, setContent] = useState<GeneratedContent | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function handleExtract() {
    if (!url.trim()) return
    setLoading(true)
    setError('')
    setContent(null)
    setSaved(false)
    try {
      const res = await fetch('/api/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      })
      const data = await res.json()
      if (data.error) setError(data.error)
      else setContent(data)
    } catch {
      setError('Failed to fetch transcript. Check your internet connection.')
    }
    setLoading(false)
  }

  async function saveToQueue() {
    if (!content) return
    setSaving(true)
    try {
      await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          posts: [
            { content: content.youtube,   platform: 'youtube',   source: 'youtube_repurpose', topic: content.title },
            { content: content.instagram, platform: 'instagram', source: 'youtube_repurpose', topic: content.title },
            { content: content.facebook,  platform: 'facebook',  source: 'youtube_repurpose', topic: content.title },
          ]
        })
      })
      setSaved(true)
    } catch {
      setError('Failed to save to queue')
    }
    setSaving(false)
  }

  function copyText(platform: string, text: string) {
    navigator.clipboard.writeText(text)
    setCopied(platform)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold flex items-center gap-2" style={{ color: 'var(--text)' }}>
          <Youtube size={20} style={{ color: '#ef4444' }} />
          YouTube → Content
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>
          Paste any YouTube URL. AI extracts the transcript and generates posts for all 3 platforms.
        </p>
      </div>

      {/* URL input */}
      <div className="rounded-xl border p-5 mb-6" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex gap-2">
          <input
            value={url}
            onChange={e => setUrl(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleExtract()}
            placeholder="https://youtube.com/watch?v=..."
            className="flex-1 px-3 py-2.5 rounded-lg text-sm border outline-none focus:border-indigo-500/60"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
          />
          <button onClick={handleExtract} disabled={loading || !url.trim()}
            className="px-5 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-40 transition-all"
            style={{ background: 'var(--accent)', color: 'white' }}>
            {loading ? <><RefreshCw size={14} className="animate-spin" /> Processing...</> : <><Zap size={14} /> Extract & Generate</>}
          </button>
        </div>
        {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
        <p className="text-xs mt-2" style={{ color: 'var(--muted)' }}>
          Works with any public YouTube video that has captions/subtitles enabled
        </p>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="space-y-3">
          {['Fetching transcript...', 'Generating YouTube description...', 'Creating Instagram caption...', 'Writing Facebook post...'].map((msg, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg" style={{ background: 'var(--surface)' }}>
              <RefreshCw size={13} className="animate-spin flex-shrink-0" style={{ color: 'var(--accent)' }} />
              <span className="text-sm" style={{ color: 'var(--muted)' }}>{msg}</span>
            </div>
          ))}
        </div>
      )}

      {/* Generated content */}
      {content && !loading && (
        <>
          {/* Title + hook */}
          <div className="rounded-xl border p-4 mb-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <p className="text-xs mb-1" style={{ color: 'var(--muted)' }}>Video</p>
            <p className="font-medium" style={{ color: 'var(--text)' }}>{content.title}</p>
            {content.hook && (
              <>
                <p className="text-xs mt-3 mb-1" style={{ color: 'var(--muted)' }}>Strongest hook extracted</p>
                <p className="text-sm italic px-3 py-2 rounded-lg border-l-2" style={{ color: 'var(--text)', borderColor: 'var(--accent)', background: 'var(--bg)' }}>
                  "{content.hook}"
                </p>
              </>
            )}
            {content.keypoints?.length > 0 && (
              <>
                <p className="text-xs mt-3 mb-1" style={{ color: 'var(--muted)' }}>Key points</p>
                <ul className="space-y-1">
                  {content.keypoints.map((p, i) => (
                    <li key={i} className="text-xs flex items-start gap-2" style={{ color: 'var(--muted)' }}>
                      <span style={{ color: 'var(--accent)' }}>·</span> {p}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          {/* Platform posts */}
          <div className="space-y-3 mb-4">
            {(['youtube', 'instagram', 'facebook'] as const).map(platform => (
              <div key={platform} className="rounded-xl border p-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium capitalize px-2 py-1 rounded-full" style={{
                    background: platformColors[platform] + '22',
                    color: platformColors[platform]
                  }}>{platform}</span>
                  <button onClick={() => copyText(platform, content[platform])}
                    className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-all"
                    style={{ background: 'var(--bg)', color: copied === platform ? '#4ade80' : 'var(--muted)' }}>
                    {copied === platform ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
                  </button>
                </div>
                <pre className="text-xs whitespace-pre-wrap font-sans leading-relaxed" style={{ color: 'var(--text)' }}>
                  {content[platform]}
                </pre>
              </div>
            ))}
          </div>

          {/* Save to queue */}
          <button onClick={saveToQueue} disabled={saving || saved}
            className="w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-60"
            style={{ background: saved ? '#166534' : 'var(--accent)', color: 'white' }}>
            {saving ? <><RefreshCw size={14} className="animate-spin" /> Saving...</>
              : saved ? <><Check size={14} /> Saved to queue!</>
              : <><ArrowRight size={14} /> Save all 3 posts to queue</>}
          </button>
        </>
      )}
    </div>
  )
}
