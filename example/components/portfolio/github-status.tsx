'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

const USER = 'Bjork133'
const FRESH_MS = 12 * 60 * 60 * 1000

type GithubEvent = { type: string; created_at: string; repo?: { name: string } }
type Status = { kind: 'loading' } | { kind: 'active'; repo: string } | { kind: 'idle' }

export function GitHubStatus({ labels }: { labels: { loading: string; active: string; idle: string } }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' })

  useEffect(() => {
    let cancelled = false
    fetch(`https://api.github.com/users/${USER}/events/public?per_page=30`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((events: GithubEvent[]) => {
        if (cancelled) return
        const last = events.find((e) => e.type === 'PushEvent' && e.repo)
        const fresh = last && Date.now() - Date.parse(last.created_at) < FRESH_MS
        setStatus(fresh && last.repo ? { kind: 'active', repo: last.repo.name.replace(`${USER}/`, '') } : { kind: 'idle' })
      })
      .catch(() => {
        if (!cancelled) setStatus({ kind: 'idle' })
      })
    return () => {
      cancelled = true
    }
  }, [])

  const live = status.kind === 'active'
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className={cn(
          'size-1.5 rounded-full',
          live ? 'animate-pulse bg-primary' : 'bg-muted-foreground/50',
        )}
      />
      {status.kind === 'loading' && labels.loading}
      {status.kind === 'idle' && labels.idle}
      {live && (
        <>
          {labels.active}{' '}
          <a
            href={`https://github.com/${USER}/${status.repo}`}
            target="_blank"
            rel="noreferrer"
            className="text-foreground underline-offset-4 hover:text-primary hover:underline"
          >
            {status.repo}
          </a>
        </>
      )}
    </span>
  )
}
