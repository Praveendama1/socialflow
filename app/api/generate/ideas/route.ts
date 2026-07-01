import { NextRequest, NextResponse } from 'next/server'
import { generateContentIdeas } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { niche, topics } = await req.json()
    if (!topics || !Array.isArray(topics)) {
      return NextResponse.json({ error: 'Topics array required' }, { status: 400 })
    }
    const ideas = await generateContentIdeas(niche || 'general', topics)
    return NextResponse.json({ ideas })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to generate ideas'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
