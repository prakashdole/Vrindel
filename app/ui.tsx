export function Mark() {
  return <svg viewBox="0 0 44 34" width="36" height="28" aria-hidden="true">
    <path transform="translate(0 34) scale(1 -1)" fill="currentColor"
      d="M0 33 18 1h7L7 33zm11 0L27 5l16 28h-8l-8-14-8 14zm12 0 4-7 4 7z"/>
  </svg>;
}

export function Arrow({ direction = 'right' }: { direction?: 'up' | 'down' | 'right' | 'diagonal' }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={direction}>
    <path d="M4 12h16m-7-7 7 7-7 7"/>
  </svg>;
}

export function Emblem({ index }: { index: number }) {
  return <svg className="emblem" aria-hidden="true" viewBox="0 0 36 36" width="26" height="26"
    stroke="currentColor" fill="none" strokeWidth="1.55" strokeLinejoin="round">
    {index === 0 && [0,45,90,135].map(a =>
      <ellipse key={a} cx="18" cy="18" rx="5.5" ry="15" transform={'rotate('+a+' 18 18)'}/>)}
    {index === 1 && [0,1,2].map(i =>
      <path key={i} d="M4 28 13 8h4l-9 20Z" transform={'translate('+i*7+' 0)'}/>)}
    {index === 2 && [0,1,2].map(i =>
      <path key={i} d="m3 11 15-8 15 8-15 8z" transform={'translate(0 '+i*7+')'}/>)}
  </svg>;
}

export function Strands({ count = 13 }: { count?: number }) {
  return <svg className="strands" viewBox="0 0 1000 180" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({length: count}, (_, i) =>
      <path key={i} d={`M-10 90 C160 ${i*8} 320 ${26*i-66} 490 90 S825 ${12*i} 1010 90`}/>)}
  </svg>;
}
