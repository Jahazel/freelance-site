const SORTED = [
  {
    answer: 'Yes',
    owner: 'Script',
    steps: ['Is every image under 500 KB?', 'Does the PR title fit the format?', 'Add up today’s orders'],
  },
  {
    answer: 'No',
    owner: 'Agent',
    steps: ['Are the function names clear?', 'Which bugs should delay the release?', 'Write a friendly summary'],
  },
]

export function Steps() {
  return (
    <div className="w-full max-w-md">
      <p className="mx-auto w-fit rounded-lg bg-raised px-label py-near text-center">Can you write exact steps for it?</p>
      <svg aria-hidden="true" viewBox="0 0 100 28" preserveAspectRatio="none" className="block h-7 w-full fill-none stroke-underline @max-[12rem]:hidden">
        <path d="M50 0V14M24 28V14H76V28" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="grid grid-cols-2 gap-x-near @max-[12rem]:mt-near @max-[12rem]:grid-cols-1 @max-[12rem]:gap-y-part">
        {SORTED.map(({ answer, owner, steps }) => (
          <div key={answer}>
            <p className="mt-tight text-center">
              <span className="text-quiet">{answer}:</span> {owner}
            </p>
            <ul className="mt-near grid gap-y-near">
              {steps.map((step) => (
                <li key={step} className="grid min-h-16 place-items-center rounded-lg bg-raised p-near text-center text-balance text-quiet">
                  {step}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
