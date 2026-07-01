'use client'
import { Youtube, Instagram, Facebook, ExternalLink, Info } from 'lucide-react'

const platforms = [
  {
    id: 'youtube',
    name: 'YouTube',
    icon: Youtube,
    color: '#ef4444',
    guide: 'https://developers.google.com/youtube/registering_an_application',
    steps: [
      'Go to Google Cloud Console',
      'Create a project → Enable YouTube Data API v3',
      'Create OAuth 2.0 credentials',
      'Add http://localhost:3000 as redirect URI',
      'Paste Client ID + Secret below'
    ],
    fields: ['Client ID', 'Client Secret']
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: Instagram,
    color: '#ec4899',
    guide: 'https://developers.facebook.com/docs/instagram-api',
    steps: [
      'Go to Meta for Developers',
      'Create an App → Add Instagram Basic Display',
      'Add your Instagram account as a test user',
      'Generate a long-lived access token',
      'Paste the token below'
    ],
    fields: ['Access Token']
  },
  {
    id: 'facebook',
    name: 'Facebook',
    icon: Facebook,
    color: '#3b82f6',
    guide: 'https://developers.facebook.com/docs/pages-api',
    steps: [
      'Go to Meta for Developers',
      'Create an App → Add Facebook Login',
      'Generate a Page Access Token',
      'Select your Facebook Page',
      'Paste the token below'
    ],
    fields: ['Page Access Token', 'Page ID']
  }
]

export default function AccountsPage() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold" style={{ color: 'var(--text)' }}>Connected Accounts</h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>
          Connect your social accounts to enable auto-publishing
        </p>
      </div>

      {/* Info banner */}
      <div className="rounded-xl border p-4 mb-6 flex gap-3" style={{ background: 'var(--surface)', borderColor: '#f59e0b44' }}>
        <Info size={16} className="flex-shrink-0 mt-0.5" style={{ color: '#f59e0b' }} />
        <div>
          <p className="text-sm font-medium" style={{ color: '#f59e0b' }}>Personal use note</p>
          <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
            All tokens are stored locally in your SQLite file on your Mac. Nothing leaves your machine.
            For now, copy-paste workflow works great — generate here, paste manually. Auto-publish coming once tokens are set.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {platforms.map(({ id, name, icon: Icon, color, guide, steps, fields }) => (
          <div key={id} className="rounded-xl border p-5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: color + '22' }}>
                <Icon size={18} style={{ color }} />
              </div>
              <div>
                <p className="font-medium text-sm" style={{ color: 'var(--text)' }}>{name}</p>
                <span className="text-xs px-2 py-0.5 rounded" style={{ background: '#1a1a2a', color: 'var(--muted)' }}>
                  Not connected
                </span>
              </div>
              <a href={guide} target="_blank" rel="noopener noreferrer"
                className="ml-auto flex items-center gap-1 text-xs" style={{ color: 'var(--accent)' }}>
                Setup guide <ExternalLink size={11} />
              </a>
            </div>

            {/* Steps */}
            <div className="mb-4">
              <p className="text-xs font-medium mb-2" style={{ color: 'var(--muted)' }}>How to connect:</p>
              <ol className="space-y-1">
                {steps.map((step, i) => (
                  <li key={i} className="text-xs flex items-start gap-2" style={{ color: 'var(--muted)' }}>
                    <span className="w-4 h-4 rounded flex-shrink-0 flex items-center justify-center text-xs" style={{ background: 'var(--bg)', color: 'var(--accent)' }}>{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            {/* Fields */}
            <div className="space-y-2">
              {fields.map(field => (
                <input key={field}
                  placeholder={field}
                  className="w-full px-3 py-2 rounded-lg text-sm border outline-none focus:border-indigo-500/60"
                  style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
                />
              ))}
              <button className="w-full py-2 rounded-lg text-sm font-medium transition-all mt-1"
                style={{ background: color + '22', color, border: `1px solid ${color}44` }}>
                Save & Connect {name}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
