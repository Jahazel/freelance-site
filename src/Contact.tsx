import { useRef } from 'react'
import { CopyButton } from './CopyButton'
import { Email } from './Email'
import { Section } from './Section'

export function Contact({ email }: { email: string }) {
  const address = useRef<HTMLAnchorElement>(null)
  return (
    <Section id="contact" title="Contact">
      <div className="grid max-w-text gap-y-near">
        <p className="text-pretty">Ask me about anything on this site.</p>
        <div className="flex flex-wrap gap-x-3">
          <p className="min-w-0">
            Email me at{' '}
            <a ref={address} className="link font-semibold wrap-anywhere" href={`mailto:${email}`}>
              <span className="link-text">
                <Email address={email} />
              </span>
            </a>
          </p>
          <CopyButton
            text={email}
            selectWhenBlocked={address}
            label="Copy"
            copiedLabel="Copied"
            hiddenLabel="email address"
            announcement="Email address copied"
            className="inline-grid justify-items-start before:-inset-x-2 before:-inset-y-2.5"
          />
        </div>
      </div>
    </Section>
  )
}
