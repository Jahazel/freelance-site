import { useRef } from 'react'
import { CopyButton } from './CopyButton'
import { Email } from './Email'
import { Section } from './Section'

export function Contact({ email }: { email: string }) {
  const address = useRef<HTMLAnchorElement>(null)
  return (
    <Section id="contact" title="Contact">
      <div className="grid max-w-text gap-y-2">
        <p className="text-pretty">Tell me what is wrong with your site, or what you want to build.</p>
        <div className="flex flex-wrap gap-x-3">
          <p className="min-w-0">
            Email me at{' '}
            <a ref={address} className="link font-semibold wrap-anywhere" href={`mailto:${email}`}>
              <span className="link-text">
                <Email address={email} />
              </span>
            </a>
          </p>
          <CopyButton email={email} address={address} />
        </div>
      </div>
    </Section>
  )
}
