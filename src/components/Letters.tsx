/** Text split into letters so it can come into focus piece by piece. Read aloud as normal text. */
export function Letters({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, i) => (
          <span key={i}>
            {i > 0 && ' '}
            <span className="w">
              {[...word].map((letter, j) => (
                <span key={j} className="c">
                  {letter}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  )
}
