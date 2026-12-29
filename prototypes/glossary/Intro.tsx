import type { Profile } from '../../src/content'
import { LogoLink, Profiles } from '../../src/Profiles'
import { Word, Words } from '../../src/Words'

/** The site's Intro with new words, and without the light and dark switch, which is now on every page. */
export function Intro({ profiles }: { profiles: Profile[] }) {
  return (
    <header>
      <div className="grid max-w-text gap-y-2 text-pretty">
        <h1 className="text-balance">
          <Words from={0} text="I’m " />
          <span className="font-semibold">
            <Words from={1} text="Jahazel Sanchez" />
          </span>
          <Words from={3} text=", a web developer." />
        </h1>
        <p>
          <Words from={9} text="I studied computer science at" />{' '}
          <Word at={14}>
            <LogoLink
              href="https://www.pomona.edu/"
              box="bg-[#0057b8] text-white"
              path="M12 2 0 8.5 12 15l9-4.9V18h3V8.5ZM4.5 13.2V18c0 2 3.4 4 7.5 4s7.5-2 7.5-4v-4.8L12 17.3Z"
            >
              Pomona College
            </LogoLink>
          </Word>
          <Words from={16} text=" and graduated in 2025. Now I build web apps and write down what I learn." />
        </p>
        <Profiles profiles={profiles} from={30} />
      </div>
    </header>
  )
}
