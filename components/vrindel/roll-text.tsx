// One line stays in the clip. Scroll rolls "From planning" up and away
// and brings "to perfection." in from below, letter by letter.
export function RollText({ from, to }: { from: string; to: string }) {
  return <span className="roll-text">
    <span className="roll-static">{from} {to}</span>
    <span className="roll-motion" aria-hidden="true">
      <span className="roll-clip">
        <span className="roll-sizer"><span>{from}</span><span>{to}</span></span>
        <Line text={from} face="out"/>
        <Line text={to} face="in"/>
      </span>
    </span>
  </span>;
}

function Line({ text, face }: { text: string; face: 'out' | 'in' }) {
  return <span className={`roll-line roll-line-${face}`}>
    {[...text].map((char, i) => {
      if (char === ' ') return <span className="roll-space" key={i}> </span>;
      return <span className="roll-char" key={i} style={{ ['--i' as string]: i }}>
        <span className="roll-face">{char}</span>
      </span>;
    })}
  </span>;
}
