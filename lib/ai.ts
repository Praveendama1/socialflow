// AI client — uses Ollama locally by default (free, no API key)
// To use OpenAI: set OPENAI_API_KEY in .env.local
// To use Anthropic: set ANTHROPIC_API_KEY in .env.local

export type Platform = 'youtube' | 'instagram' | 'facebook'

interface GenerateOptions {
  topic: string
  platform: Platform
  tone?: string
  extraContext?: string
}

async function callOllama(prompt: string): Promise<string> {
  let res: Response
  try {
    res = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3.2',
        prompt,
        stream: false
      })
    })
  } catch {
    throw new Error('Ollama is not running. Install Ollama or add OPENAI_API_KEY/ANTHROPIC_API_KEY in .env.local.')
  }
  if (!res.ok) throw new Error('Ollama not running. Start it with: ollama serve')
  const data = await res.json()
  return data.response
}

async function callOpenAI(prompt: string): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500
    })
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'OpenAI request failed')
  return data.choices[0].message.content
}

async function callAnthropic(prompt: string): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY!,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 500,
      messages: [{ role: 'user', content: prompt }]
    })
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'Anthropic request failed')
  return data.content[0].text
}

export async function callAI(prompt: string): Promise<string> {
  if (process.env.ANTHROPIC_API_KEY) return callAnthropic(prompt)
  if (process.env.OPENAI_API_KEY) return callOpenAI(prompt)
  // Default: local Ollama
  return callOllama(prompt)
}

function cleanTopic(topic: string) {
  return topic.trim().replace(/\s+/g, ' ')
}

function fallbackHashtags(topic: string, niche = '') {
  const words = `${topic} ${niche}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3)
    .slice(0, 10)

  return Array.from(new Set([...words, 'content', 'creator', 'socialmedia']))
    .slice(0, 12)
    .map(word => `#${word}`)
    .join(' ')
}

function fallbackPost(opts: GenerateOptions): string {
  const topic = cleanTopic(opts.topic)
  const niche = opts.extraContext?.match(/for the (.+?) niche/i)?.[1] || ''
  const hashtags = fallbackHashtags(topic, niche)

  if (opts.platform === 'youtube') {
    return `${topic}: what matters, what changes, and what to do next.

In this video, we break down the key ideas behind ${topic} and turn them into clear, practical takeaways${niche ? ` for ${niche}` : ''}.

[00:00 Intro]
[01:30 Why this matters]
[03:45 Key takeaways]
[06:00 Practical next steps]

If this helped, like the video, subscribe for more, and drop your biggest question in the comments.

${hashtags}`
  }

  if (opts.platform === 'instagram') {
    return `Everyone is talking about ${topic}, but the real opportunity is knowing what to do with it.

Here is the simple version:

1. Notice what is changing.
2. Find the part your audience actually cares about.
3. Turn that into one clear action, story, or lesson.

${niche ? `For ${niche}, this is especially useful because the best content is not just timely - it is specific.` : 'The best content is not just timely - it is specific.'}

What is your take on ${topic}?

${hashtags}`
  }

  return `${topic} is one of those topics that gets more useful once you make it practical.

The big question is not just "what is happening?" It is "what should we do differently because of it?"

For creators and teams${niche ? ` in ${niche}` : ''}, the answer usually starts with a simple move: explain the shift, share a concrete example, and give people one next step they can use today.

What part of ${topic} feels most relevant to you right now?

${hashtags.split(' ').slice(0, 3).join(' ')}`
}

function fallbackIdeas(niche: string, trendingTopics: string[]): string[] {
  const topics = trendingTopics.length ? trendingTopics : ['current trends']
  return topics.flatMap(topic => [
    `How ${topic} is changing the way ${niche} creators plan content`,
    `What most people misunderstand about ${topic} in ${niche}`,
    `A practical ${niche} playbook for using ${topic} this week`
  ]).slice(0, 10)
}

function fallbackRepurpose(transcript: string, topic: string) {
  const title = cleanTopic(topic || 'YouTube video')
  const summary = transcript
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 280)

  return {
    youtube: fallbackPost({ topic: title, platform: 'youtube', extraContext: summary }),
    instagram: fallbackPost({ topic: title, platform: 'instagram', extraContext: summary }),
    facebook: fallbackPost({ topic: title, platform: 'facebook', extraContext: summary }),
    hook: `${title}: the part most people miss`,
    keypoints: [
      'Identify the main promise from the original video',
      'Turn the best insight into a short, platform-specific post',
      'Ask a focused question to invite replies'
    ]
  }
}

const platformInstructions: Record<Platform, string> = {
  youtube: `Write a YouTube video description.
- First 2 lines must hook the viewer (visible before "Show more")
- Include timestamps placeholder [00:00 Intro]
- Add 5-10 relevant hashtags at the bottom
- Include a call to action (like, subscribe, comment)
- Max 500 words`,

  instagram: `Write an Instagram caption.
- Start with a strong hook (first line is everything)
- Keep it conversational and personal
- Add line breaks for readability
- End with a question to drive comments
- Add 20-30 hashtags at the bottom separated by line break
- Max 300 words`,

  facebook: `Write a Facebook post.
- Conversational and friendly tone
- Tell a short story or share a perspective
- Ask a question at the end to drive engagement
- 2-4 short paragraphs max
- No hashtag spam (2-3 max)
- Max 200 words`
}

export async function generatePost(opts: GenerateOptions): Promise<string> {
  const { topic, platform, tone = 'informative and engaging', extraContext = '' } = opts

  const prompt = `You are a social media content expert.

Topic: ${topic}
Platform: ${platform}
Tone: ${tone}
${extraContext ? `Additional context: ${extraContext}` : ''}

${platformInstructions[platform]}

Write only the post content. No explanations, no "Here's your post:", just the raw content ready to copy-paste.`

  try {
    return await callAI(prompt)
  } catch (err) {
    console.warn('AI backend unavailable, using local fallback:', err instanceof Error ? err.message : err)
    return fallbackPost(opts)
  }
}

export async function generateAllPlatforms(topic: string, extraContext = '') {
  const platforms: Platform[] = ['youtube', 'instagram', 'facebook']
  return Object.fromEntries(
    await Promise.all(platforms.map(async p => [
      p,
      await generatePost({ topic, platform: p, extraContext })
    ]))
  )
}

export async function generateContentIdeas(niche: string, trendingTopics: string[]): Promise<string[]> {
  const prompt = `You are a content strategist.

Niche: ${niche}
Trending topics right now: ${trendingTopics.join(', ')}

Generate 10 content ideas that combine the niche with trending topics.
Each idea should be a specific video/post title (not vague).
Format: one idea per line, no numbering, no bullets.
Focus on ideas that could go viral.`

  try {
    const response = await callAI(prompt)
    return response.split('\n').filter(l => l.trim().length > 0).slice(0, 10)
  } catch (err) {
    console.warn('AI backend unavailable, using local fallback ideas:', err instanceof Error ? err.message : err)
    return fallbackIdeas(niche, trendingTopics)
  }
}

export async function repurposeTranscript(transcript: string, topic: string) {
  const prompt = `You are a content repurposing expert.

Original content topic: ${topic}
Transcript/content: ${transcript.slice(0, 3000)}

Repurpose this into social media content. Return JSON only, no explanation:
{
  "youtube": "YouTube description here",
  "instagram": "Instagram caption here",
  "facebook": "Facebook post here",
  "hook": "The strongest hook/opening line from this content",
  "keypoints": ["point 1", "point 2", "point 3"]
}`

  let response: string
  try {
    response = await callAI(prompt)
  } catch (err) {
    console.warn('AI backend unavailable, using local fallback repurpose:', err instanceof Error ? err.message : err)
    return fallbackRepurpose(transcript, topic)
  }
  try {
    const clean = response.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
  } catch {
    return { youtube: response, instagram: response, facebook: response, hook: '', keypoints: [] }
  }
}
