/** A title that opens another site. The arrow takes no space, so it never moves or wraps the title. */
export function TitleLink({ href, children }: { href: string; children: string }) {
  return (
    <a className="link" href={href} target="_blank" rel="noreferrer">
      <span className="link-text">{children}</span>
      <span aria-hidden="true" className="relative">
        &#x2060;
        <svg viewBox="0 0 16 10" className="link-arrow absolute top-[0.32em] left-1.5 h-[calc(10em/14)]">
          <path d="M0 5h14.5M10.5 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      </span>
    </a>
  )
}
