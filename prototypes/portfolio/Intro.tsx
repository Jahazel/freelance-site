import type { Profile } from './content'
import { LogoLink, Profiles } from './Profiles'
import { ThemeButton, type ThemeProps } from './theme/ThemeButton'
import { Word, Words } from './Words'

/** Three thoughts that lead to each other: who, then the past up to now, then where. */
export function Intro({ profiles, theme, toggle }: { profiles: Profile[] } & ThemeProps) {
  return (
    <header className="relative">
      <div className="grid max-w-text gap-y-2 text-pretty">
        <h1 className="pr-9 text-balance">
          <Words from={0} text="I’m " />
          <span className="font-semibold">
            <Words from={1} text="Jahazel Sanchez" />
          </span>
          <Words from={3} text=", a web developer for small businesses." />
        </h1>
        <p>
          <Words from={9} text="I studied computer science at" />{' '}
          <Word at={14}>
            {/* The college seal is a blur at this size, so the link has a graduation cap in the college's blue. */}
            <LogoLink
              href="https://www.pomona.edu/"
              box="bg-[#0057b8] text-white"
              path="M12 2 0 8.5 12 15l9-4.9V18h3V8.5ZM4.5 13.2V18c0 2 3.4 4 7.5 4s7.5-2 7.5-4v-4.8L12 17.3Z"
            >
              Pomona College
            </LogoLink>
          </Word>
          <Words from={16} text=", graduated in 2025, and now fix websites, build new ones, and make custom web apps." />
        </p>
        <Profiles profiles={profiles} from={30} />
      </div>
      {/* Lines up with the project dates below. */}
      <ThemeButton theme={theme} toggle={toggle} at={6} className="absolute top-0 right-0" />
    </header>
  )
}
