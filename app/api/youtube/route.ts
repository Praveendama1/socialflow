import { NextRequest, NextResponse } from 'next/server'
import { getYouTubeTranscript } from '@/lib/youtube'
import { repurposeTranscript } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json()
    if (!url) return NextResponse.json({ error: 'YouTube URL required' }, { status: 400 })

    // 1. Get transcript
    const { transcript, title, videoId } = await getYouTubeTranscript(url)

    // 2. Repurpose with AI
    const content = await repurposeTranscript(transcript, title)

    return NextResponse.json({
      title,
      videoId,
      youtube:   content.youtube   || '',
      instagram: content.instagram || '',
      facebook:  content.facebook  || '',
      hook:      content.hook      || '',
      keypoints: content.keypoints || []
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to process YouTube video'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
