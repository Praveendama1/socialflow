import { NextRequest, NextResponse } from 'next/server'
import { fetchAllTrending } from '@/lib/trending'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const niche = searchParams.get('niche') || 'tech'
    const items = await fetchAllTrending(niche)
    return NextResponse.json({ items })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch trending'
    return NextResponse.json({ error: msg, items: [] }, { status: 500 })
  }
}
