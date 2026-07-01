'use client'
import { useState, useEffect, useCallback } from 'react'
import { CalendarDays, Trash2, Send, RefreshCw, Clock, CheckCircle, AlertCircle } from 'lucide-react'

interface Post {
  id: number
  content: string
  platform: string
  status: string
  scheduled_at: string | null
  published_at: string | null
  topic: string | null
  created_at: string
}

const platformColors: Record<string, string> = {
  youtube: '#ef4444',
  instagram: '#ec4899',
  facebook: '#3b82f6'
}

const statusIcons: Record<string, React.ReactNode> = {
  draft:     <Clock size={12} />,
  scheduled: <CalendarDays size={12} />,
  published: <CheckCircle size={12} />,
  failed:    <AlertCircle size={12} />
}

const statusColors: Record<string, string> = {
  draft: '#888899',
  scheduled: '#f59e0b',
  published: '#4ade80',
  failed: '#ef4444'
}

export default function QueuePage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [filter, setFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<number | null>(null)

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/posts')
      const data = await res.json()
      setPosts(data.posts || [])
    } catch {
      console.error('Failed to fetch posts')
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchPosts() }, [fetchPosts])

  async function deletePost(id: number) {
    setDeleting(id)
    await fetch(`/api/posts/${id}`, { method: 'DELETE' })
    await fetchPosts()
    setDeleting(null)
  }

  const filtered = filter === 'all' ? posts : posts.filter(p =>
    filter === 'platform' ? true : p.status === filter
  )

  const counts = {
    all: posts.length,
    draft: posts.filter(p => p.status === 'draft').length,
    scheduled: posts.filter(p => p.status === 'scheduled').length,
    published: posts.filter(p => p.status === 'published').length,
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2" style={{ color: 'var(--text)' }}>
            <CalendarDays size={20} style={{ color: 'var(--accent)' }} />
            Content Queue
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>{posts.length} posts total</p>
        </div>
        <button onClick={fetchPosts} className="p-2 rounded-lg border transition-all"
          style={{ borderColor: 'var(--border)', background: 'var(--surface)', color: 'var(--muted)' }}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-5">
        {(['all', 'draft', 'scheduled', 'published'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all border"
            style={{
              background: filter === f ? 'var(--accent)' : 'var(--surface)',
              borderColor: filter === f ? 'var(--accent)' : 'var(--border)',
              color: filter === f ? 'white' : 'var(--muted)'
            }}>
            {f} ({counts[f] ?? 0})
          </button>
        ))}
      </div>

      {/* Posts */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl animate-pulse" style={{ background: 'var(--surface)' }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16" style={{ color: 'var(--muted)' }}>
          <CalendarDays size={32} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No posts yet</p>
          <p className="text-xs mt-1">Generate content from the Overview or YouTube pages</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(post => (
            <div key={post.id} className="rounded-xl border p-4 group transition-all"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full capitalize"
                      style={{ background: (platformColors[post.platform] || '#888') + '22', color: platformColors[post.platform] || '#888' }}>
                      {post.platform}
                    </span>
                    <span className="flex items-center gap-1 text-xs"
                      style={{ color: statusColors[post.status] || 'var(--muted)' }}>
                      {statusIcons[post.status]} {post.status}
                    </span>
                    {post.topic && (
                      <span className="text-xs" style={{ color: 'var(--muted)' }}>· {post.topic.slice(0, 40)}</span>
                    )}
                    <span className="text-xs ml-auto" style={{ color: 'var(--muted)' }}>
                      {new Date(post.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed line-clamp-3" style={{ color: 'var(--text)' }}>
                    {post.content.slice(0, 200)}{post.content.length > 200 ? '...' : ''}
                  </p>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0">
                  <button
                    onClick={() => navigator.clipboard.writeText(post.content)}
                    className="p-1.5 rounded-lg text-xs transition-all"
                    style={{ background: 'var(--bg)', color: 'var(--muted)' }}>
                    <Send size={13} />
                  </button>
                  <button
                    onClick={() => deletePost(post.id)}
                    disabled={deleting === post.id}
                    className="p-1.5 rounded-lg text-xs transition-all"
                    style={{ background: 'var(--bg)', color: deleting === post.id ? 'var(--muted)' : '#ef4444' }}>
                    {deleting === post.id ? <RefreshCw size={13} className="animate-spin" /> : <Trash2 size={13} />}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
