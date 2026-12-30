import { useState } from 'react'

const SIDES = [
  { who: 'Calculator', question: '2 + 2', answers: ['4', '4', '4', '4', '4'] },
  { who: 'AI model', question: 'Name my cat', answers: ['Miso', 'Olive', 'Miso', 'Pepper', 'Luna'] },
]
const LAST = SIDES[0].answers.length

export function Answers({ caption }: { caption: string }) {
  const [asked, setAsked] = useState(2)
  const isDone = asked === LAST
  return (
    <figure className="mt-part">
      <div className="@container grid grid-cols-[minmax(0,1fr)] place-items-center rounded-xl border border-dashed border-ring/80 p-inset">
        <div className="flex w-full max-w-96 flex-col items-center gap-y-part">
          <div className="grid w-full grid-cols-2 gap-x-near @max-[12rem]:grid-cols-1 @max-[12rem]:gap-y-part">
            {SIDES.map(({ who, question, answers }) => (
              <div key={who} className="text-center">
                <p className="text-quiet">{who}</p>
                <p className="mt-near rounded-lg bg-raised p-near">{question}</p>
                <ol className="mt-near grid gap-y-tight">
                  {answers.map((answer, index) => (
                    <li key={index} aria-hidden={index >= asked} className="grid place-items-center *:[grid-area:1/1]">
                      <span className={`size-[5px] rounded-full bg-ring ${fade(index >= asked)}`} />
                      <span className={fade(index < asked)}>{answer}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <p role="status" className="sr-only">
            {`Asked ${asked} times. ${SIDES.map(({ who, answers }) => `${who}: ${answers[asked - 1]}`).join('. ')}.`}
          </p>
          <button
            type="button"
            onClick={() => setAsked(isDone ? 1 : asked + 1)}
            className="relative cursor-pointer rounded-full bg-raised px-4 py-tight text-quiet transition-colors duration-300 ease-[ease] select-none before:absolute before:-inset-x-2 before:-inset-y-2 hover:text-ink focus-visible:rounded-full active:text-ink active:duration-100"
          >
            {isDone ? 'Start over' : 'Ask again'}
          </button>
        </div>
      </div>
      <figcaption className="mt-label text-center text-quiet">{caption}</figcaption>
    </figure>
  )
}

const fade = (on: boolean) =>
  `transition-[opacity,scale] duration-300 ease-out still:transition-none ${on ? '' : 'scale-75 opacity-0'}`
