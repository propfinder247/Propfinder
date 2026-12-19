const artwork: Record<string, React.ReactNode> = {
  Apartment: (
    <>
      <path d="M22 72V28h24m-27 0h27V14h28v58M43 14h34M51 14V9h18v5M74 36h22v36M74 32h24v4M54 72V60h12v12"/>
      {[22,32,42,52].map(y => <path key={y} d={`M52 ${y}v3m8-3v3m8-3v3`}/>)}
      {[36,46,56,66].map(y => <path key={y} d={`M27 ${y}h14m-12 0v-4m10 4v-4`}/>)}
      <path d="M80 43h10m-10 8h10m-10 8h10m-10 8h10"/>
    </>
  ),
  Villa: (
    <>
      <path d="M18 72V46h54v26M13 46v-5h64v5H13M36 41V22h54v50M31 22v-5h64v5H31M44 41V28h35v13M55 28v13m13-13v13M25 72V53h23v19M36 53v19m20 0V53h9v19M78 49h12m-12 6h12m-12 6h12"/>
      <path d="M102 72V54m0 9c-15 0-5-26 0-26s15 26 0 26Z"/>
    </>
  ),
  Plot: (
    <>
      <path d="m10 52 49-19 51 19-51 21zM10 52v6l49 21 51-21v-6M59 73v6"/>
      <path strokeDasharray="4 4" d="m34 43 50 20m-51 0 51-20"/>
      <path fill="var(--surface)" d="M60 51S43 34 43 23a17 17 0 0 1 34 0c0 11-17 28-17 28Z"/>
      <circle cx="60" cy="23" r="6"/>
      <path d="M22 46V34h6v10m63 0V34h6v12"/>
    </>
  ),
  Commercial: (
    <>
      <path d="M21 72V37l27-9v44M48 30V11l33 10v51M55 18v35m7-33v33m7-31v31m6-29v29M21 44l27-8M21 52l27-8M21 60l27-8M21 68l27-8M81 39l17 5v28M81 48l17 5m-17 4 17 5M48 58h33M57 72V62h15v10M64 62v10"/>
    </>
  ),
  Luxury: (
    <>
      <path d="M18 44 44 22l26 22M24 39v33h38V39M34 72V52h14v20M39 39h9v6h-9zM54 29v-7h7v14"/>
      <path d="m57 19 13-9 12 8L101 5m-14 0h14v14"/>
      <circle cx="84" cy="54" r="18"/>
      <path d="M77 44h14m-14 5h14m-12-5c11 0 11 11 0 11h-2l11 10"/>
    </>
  ),
};

export function PropertyIcon({ type }: { type: string }) {
  return (
    <svg className="landmark" viewBox="0 0 120 84" fill="none" stroke="currentColor"
      strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="60" cy="44" r="39" fill="var(--sky)" stroke="none"/>
      <circle cx={type === "Luxury" ? 26 : 93} cy="19" r="9" fill="#edbd66" stroke="none"/>
      {type !== "Plot" && <path d="M9 72h102M32 77h56"/>}
      <g className="property-art">{artwork[type]}</g>
    </svg>
  );
}