import { NextRequest, NextResponse } from 'next/server'
import { generateAllPlatforms } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { topic, niche } = await req.json()
    if (!topic) return NextResponse.json({ error: 'Topic is required' }, { status: 400 })

    const extraContext = niche ? `This content is for the ${niche} niche.` : ''
    const results = await generateAllPlatforms(topic, extraContext)
    return NextResponse.json(results)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Generation failed'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
