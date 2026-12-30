import { useState } from 'react'

export function Bug() {
  const [fixed, setFixed] = useState(false)
  return (
    <div className="flex w-full max-w-96 flex-col items-center gap-y-part">
      <div role="status" className="grid w-full grid-cols-3 gap-near @max-[12rem]:grid-cols-1">
        {[1, 2, 100].map((run) => (
          <div key={run} className="rounded-lg bg-raised py-label text-center tabular-nums">
            <p className="text-quiet">run {run}</p>
            <p className="mt-tight">10 + 20</p>
            <p>{fixed ? '= 30' : '= −10'}</p>
          </div>
        ))}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={fixed}
        onClick={() => setFixed(!fixed)}
        className="group/switch relative flex cursor-pointer items-center gap-x-label select-none before:absolute before:-inset-3"
      >
        <span className="text-quiet transition-colors duration-300 ease-[ease] group-hover/switch:text-ink group-active/switch:text-ink group-active/switch:duration-100">
          Fix the bug
        </span>
        <span className={`h-5 w-9 rounded-full p-0.5 transition-colors duration-300 ease-[ease] still:transition-none ${fixed ? 'bg-ink' : 'bg-ring'}`}>
          <span
            className={`block size-4 rounded-full bg-paper transition-[translate] duration-300 ease-glide still:transition-none ${fixed ? 'translate-x-4' : ''}`}
          />
        </span>
      </button>
    </div>
  )
}
