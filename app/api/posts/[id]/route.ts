import { NextRequest, NextResponse } from 'next/server'
import { db, initDb } from '@/lib/db'

let initialized = false
async function ensureDb() {
  if (!initialized) { await initDb(); initialized = true }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await ensureDb()
    await db.execute({ sql: 'DELETE FROM posts WHERE id = ?', args: [params.id] })
    return NextResponse.json({ ok: true })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to delete'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
