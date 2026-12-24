import { Fragment } from 'react'
import type { Profile } from './content'
import { Word, Words } from './Words'

const list = new Intl.ListFormat('en', { type: 'conjunction' })

// Logo shapes from Simple Icons 13 (CC0).
const logos: Record<Profile['site'], { box: string; path: string }> = {
  'X (Twitter)': {
    box: 'bg-black text-white shadow-[inset_0_0_0_1px_#3a3a3a]',
    path: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
  },
  LinkedIn: {
    box: 'bg-[#0a66c2] text-white',
    path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  },
  GitHub: {
    box: 'bg-ink text-paper',
    path: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  },
}

/** A link with a small logo before its name. Both stay on one line. */
export function LogoLink({ href, box, path, children }: { href: string; box: string; path: string; children: string }) {
  return (
    <a
      className="link relative inline-block whitespace-nowrap text-ink before:absolute before:-inset-x-1 before:-inset-y-2.5"
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      <span
        aria-hidden="true"
        className={`mr-1.5 ml-0.5 inline-grid size-[1em] translate-y-[0.07em] place-items-center rounded-[4px] ${box}`}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-[0.65em]">
          <path d={path} />
        </svg>
      </span>
      <span className="link-text">{children}</span>
    </a>
  )
}

export function Profiles({ profiles, from }: { profiles: Profile[]; from: number }) {
  if (profiles.length === 0) return null
  return (
    <p>
      <Words from={from} text="I’m on" />{' '}
      {list.formatToParts(profiles.map(({ site }) => site)).map((part, index) => {
        const profile = profiles.find(({ site }) => part.type === 'element' && site === part.value)
        return profile ? (
          <Word key={index} at={from + 2 + index}>
            <LogoLink href={profile.url} {...logos[profile.site]}>
              {profile.site}
            </LogoLink>
          </Word>
        ) : (
          <Fragment key={index}>
            <Words from={from + 2 + index} text={part.value} />
          </Fragment>
        )
      })}
      <Word at={from + 2 + profiles.length * 2}>.</Word>
    </p>
  )
}
