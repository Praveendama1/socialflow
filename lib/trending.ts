// Fetches trending content with zero API keys
// Uses: Google Trends RSS, Reddit JSON API (public), YouTube trending RSS

export interface TrendingItem {
  title: string
  source: string
  url: string
  score: number
}

async function fetchGoogleTrends(niche = ''): Promise<TrendingItem[]> {
  try {
    const url = 'https://trends.google.com/trends/trendingsearches/daily/rss?geo=US'
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      next: { revalidate: 3600 }
    })
    const xml = await res.text()
    const items: TrendingItem[] = []
    const matches = xml.matchAll(/<title><!\[CDATA\[([^\]]+)\]\]><\/title>/g)
    for (const m of matches) {
      const title = m[1].trim()
      if (title && title !== 'Google Trends' && title.length > 3) {
        items.push({ title, source: 'Google Trends', url: `https://trends.google.com/trends/explore?q=${encodeURIComponent(title)}`, score: 90 })
      }
    }
    return items.slice(0, 10)
  } catch {
    return []
  }
}

async function fetchRedditTrending(subreddit = 'technology'): Promise<TrendingItem[]> {
  try {
    const url = `https://www.reddit.com/r/${subreddit}/hot.json?limit=10`
    const res = await fetch(url, {
      headers: { 'User-Agent': 'SocialFlow/1.0' },
      next: { revalidate: 1800 }
    })
    const data = await res.json()
    return data.data.children
      .filter((p: { data: { stickied: boolean } }) => !p.data.stickied)
      .map((p: { data: { title: string; score: number; permalink: string } }) => ({
        title: p.data.title,
        source: `r/${subreddit}`,
        url: `https://reddit.com${p.data.permalink}`,
        score: Math.min(99, Math.floor(p.data.score / 100))
      }))
      .slice(0, 8)
  } catch {
    return []
  }
}

async function fetchHackerNews(): Promise<TrendingItem[]> {
  try {
    const res = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json', {
      next: { revalidate: 1800 }
    })
    const ids = await res.json()
    const top5 = ids.slice(0, 5)
    const stories = await Promise.all(
      top5.map((id: number) =>
        fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)
          .then(r => r.json())
          .catch(() => null)
      )
    )
    return stories
      .filter(Boolean)
      .map((s: { title: string; score: number; url?: string; id: number }) => ({
        title: s.title,
        source: 'Hacker News',
        url: s.url || `https://news.ycombinator.com/item?id=${s.id}`,
        score: Math.min(99, Math.floor(s.score / 10))
      }))
  } catch {
    return []
  }
}

const nicheSubreddits: Record<string, string> = {
  tech: 'technology',
  ai: 'artificial',
  business: 'entrepreneur',
  fitness: 'fitness',
  food: 'food',
  gaming: 'gaming',
  finance: 'personalfinance',
  marketing: 'marketing',
  default: 'technology'
}

export async function fetchAllTrending(niche = 'tech'): Promise<TrendingItem[]> {
  const subreddit = nicheSubreddits[niche.toLowerCase()] || nicheSubreddits.default

  const [google, reddit, hn] = await Promise.allSettled([
    fetchGoogleTrends(niche),
    fetchRedditTrending(subreddit),
    fetchHackerNews()
  ])

  const all: TrendingItem[] = [
    ...(google.status === 'fulfilled' ? google.value : []),
    ...(reddit.status === 'fulfilled' ? reddit.value : []),
    ...(hn.status === 'fulfilled' ? hn.value : [])
  ]

  // Deduplicate by similar titles
  const seen = new Set<string>()
  return all.filter(item => {
    const key = item.title.toLowerCase().slice(0, 30)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).sort((a, b) => b.score - a.score).slice(0, 20)
}
