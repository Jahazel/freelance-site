import { Fragment } from 'react'

export function Email({ address }: { address: string }) {
  const [user, domain] = address.split('@')
  return (
    <>
      {user}@<wbr />
      {domain.split('.').map((part, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <>
              <wbr />.
            </>
          )}
          {part}
        </Fragment>
      ))}
    </>
  )
}
