import { NextRequest, NextResponse } from 'next/server'
import { db, initDb } from '@/lib/db'

let initialized = false
async function ensureDb() {
  if (!initialized) { await initDb(); initialized = true }
}

export async function GET() {
  try {
    await ensureDb()
    const result = await db.execute('SELECT * FROM posts ORDER BY created_at DESC')
    return NextResponse.json({ posts: result.rows })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch posts'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureDb()
    const body = await req.json()

    // Support bulk: { posts: [...] } or single: { content, platform, ... }
    const items = body.posts ?? [body]

    for (const item of items) {
      const { content, platform, source = 'manual', topic = null, scheduled_at = null } = item
      await db.execute({
        sql: `INSERT INTO posts (content, platform, status, scheduled_at, source, topic)
              VALUES (?, ?, 'draft', ?, ?, ?)`,
        args: [content, platform, scheduled_at, source, topic]
      })
    }

    return NextResponse.json({ ok: true, count: items.length })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to save post'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
