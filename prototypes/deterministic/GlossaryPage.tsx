import { useState, type CSSProperties, type PointerEvent } from 'react'
import { Mark } from '../../src/glossary/Mark'
import { GLOSSARY } from '../../src/glossary/terms'
import { OpenLink } from '../../src/OpenLink'
import type { Page, Site } from '../../src/pages'
import { RISE } from '../../src/rise'
import { TitleBar } from '../../src/TitleBar'
import { PICTURES } from './samples'

type Props = { words: Site['words']; rises: boolean; onOpen: (page: Page) => void; onBack: () => void }

export function GlossaryPage({ words, rises, onOpen, onBack }: Props) {
  return (
    <article className="@container">
      <TitleBar title={GLOSSARY.name} onBack={onBack} />
      <ul className={`mt-group grid gap-x-part gap-y-group sm:grid-cols-2 lg:grid-cols-3 ${rises ? RISE : ''}`}>
        {words.map((page) => (
          <li key={page.path} data-opens={page.path}>
            <Tile page={page} onOpen={() => onOpen(page)} />
          </li>
        ))}
      </ul>
    </article>
  )
}

function Tile({ page: { path, term }, onOpen }: { page: Site['words'][number]; onOpen: () => void }) {
  const [run, setRun] = useState(0)
  const runAgain = ({ pointerType }: PointerEvent) => pointerType === 'mouse' && setRun((last) => last + 1)
  const Sample = PICTURES[term.slug]
  return (
    <div onPointerEnter={runAgain}>
      <OpenLink href={path} onOpen={onOpen} className="group/tile block select-none [-webkit-touch-callout:none]">
        <span
          aria-hidden="true"
          className="grid aspect-[4/3] place-items-center rounded-xl bg-raised p-4 transition-opacity duration-300 ease-[ease] group-active/tile:opacity-70 group-active/tile:duration-100"
        >
          {Sample ? <Sample /> : <Runs run={run} />}
        </span>
        <span data-glide="title" className="mt-label block w-fit font-semibold wrap-anywhere">
          {term.name}
        </span>
        <span className="mt-tight line-clamp-5 text-pretty wrap-anywhere text-quiet">{term.meaning}</span>
      </OpenLink>
    </div>
  )
}

const RULE_RUNS = ['11010', '10111', '01101', '11100']
const SCRIPT_RUN = '11111'

/** The top row gives a new result on each run. The bottom row always gives the same one. */
function Runs({ run }: { run: number }) {
  return (
    <span className="grid w-[85%] gap-y-[12%]">
      {[RULE_RUNS[run % RULE_RUNS.length], SCRIPT_RUN].map((marks, row) => (
        <span key={row} className="grid auto-cols-fr grid-flow-col gap-x-[6%]">
          {[...marks].map((mark, at) => (
            <span key={at} className="[&_*]:delay-(--turn) still:[&_*]:delay-0" style={{ '--turn': `${at * 70}ms` } as CSSProperties}>
              <Mark state={mark === '1' ? 'kept' : 'missed'} />
            </span>
          ))}
        </span>
      ))}
    </span>
  )
}
