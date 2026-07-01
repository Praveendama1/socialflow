// Fetches YouTube transcript without any API key
// Uses youtube-transcript package which scrapes public captions

export interface TranscriptResult {
  title: string
  transcript: string
  videoId: string
  url: string
}

function extractVideoId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
    /^([a-zA-Z0-9_-]{11})$/
  ]
  for (const p of patterns) {
    const m = url.match(p)
    if (m) return m[1]
  }
  return null
}

export async function getYouTubeTranscript(urlOrId: string): Promise<TranscriptResult> {
  const videoId = extractVideoId(urlOrId)
  if (!videoId) throw new Error('Invalid YouTube URL or video ID')

  // Dynamic import to avoid SSR issues
  const { YoutubeTranscript } = await import('youtube-transcript')
  
  const transcriptItems = await YoutubeTranscript.fetchTranscript(videoId)
  const transcript = transcriptItems.map((t: { text: string }) => t.text).join(' ')

  // Fetch title from YouTube oEmbed (no API key needed)
  let title = `YouTube Video ${videoId}`
  try {
    const oEmbed = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
    )
    if (oEmbed.ok) {
      const data = await oEmbed.json()
      title = data.title
    }
  } catch {
    // title stays as fallback
  }

  return {
    title,
    transcript,
    videoId,
    url: `https://www.youtube.com/watch?v=${videoId}`
  }
}
