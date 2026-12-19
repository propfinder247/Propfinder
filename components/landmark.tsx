import { MapPin } from "lucide-react";

const landmarks = {
  bangalore: (
    <>
      <path d="M13 72V48h94v24M10 48h100M15 43h90v5M42 72V38h36v34M39 38h42l-21-9zM47 33v-5h26v5M50 28q0-10 10-14 10 4 10 14M60 14V7M38 72h44M42 68h36M42 43h36"/>
      {[22,98].map(x => <path key={x} transform={`translate(${x} 0)`} d="M-6 43v-6h12v6M-5 37q0-6 5-8 5 2 5 8M0 29v-4"/>)}
      {[18,25,32,87,94,101].map(x => <path key={x} d={`M${x} 54v6m0 5v6`}/>)}
      {[47,53,60,67,73].map(x => <path key={x} d={`M${x} 46v19`}/>)}
    </>
  ),
  "tamil-nadu": (
    <>
      <path d="M13 72V60h94v12M10 60h100M18 60v-6h84v6M31 72V57L46 16h28l15 41v15M49 72V60q11-15 22 0v12M45 72V58h4m22 0h4v14M44 16q0-7 7-7h18q7 0 7 7zM50 9V5m10 4V5m10 4V5"/>
      {[0,1,2,3,4].map(i => <g key={i} transform={`translate(60 ${18+8*i})`}>
        <path d={`M${-18-i*3} 2h${36+i*6}M-10 6V4m10 2V4m10 2V4`}/>
      </g>)}
      <path d="M20 72v-7h5v7m70 0v-7h5v7"/>
    </>
  ),
  hyderabad: (
    <>
      <path d="M27 72V34h66v38M36 72v-6q0-14 24-20 24 6 24 20v6M32 42h56M32 30h56"/>
      {[41,50,59,68,77].map(x=><path key={x} d={`M${x} 41v-3q2-4 4 0v3`}/>)}
      {[26,94].map(x=><path key={x} transform={`translate(${x} 0)`} d="M-6 72V26h12v46zM-8 26h16M-8 44h16M-8 56h16M-5 26v-7h10v7M-7 19Q-7 13 0 10q7 3 7 9zM0 10V5M0 31v7m0 10v4m0 10v5"/>)}
      <path d="M46 71v-5q0-8 14-13 14 5 14 13v5"/>
    </>
  ),
  mumbai: (
    <>
      <path d="M16 72V38h88v34M13 38h94M17 33h86v5M37 72V28h46v44M34 28h52M39 28v-6h42v6M37 39h46M45 72V59q0-11 15-16 15 5 15 16v13M50 72V60q0-8 10-11 10 3 10 11v12"/>
      {[22,41,79,98].map(x=><path key={x} transform={`translate(${x} ${x===22||x===98?11:0})`} d="M-4 22v-6h8v6M-6 16q0-5 6-8 6 3 6 8zM0 8V5"/>)}
      {[23,90].map(x=><path key={x} d={`M${x} 72V57q4-8 8 0v15m-8-26h8`}/>)}
      <path d="M45 34h30M18 65h18m48 0h18"/>
    </>
  ),
  goa: (
    <>
      <path d="M12 71q22-13 51 0M29 65Q45 46 39 26M37 65q12-22 2-39M39 26Q18 4 7 30q15-8 32-4Q22 22 17 47q11-15 22-21Q34 8 53 5q-9 8-14 21Q55 8 71 27q-16-6-32-1 19-1 22 18-10-12-22-18M55 61h54M65 67q6-3 12 0t12 0 12 0M64 73h27M84 56V31L69 54h15m5-15 10 15H89z"/>
    </>
  ),
  dubai: (
    <>
      <path d="M11 72V55h9v17m5 0V40l10-8v40m6 0V55h7V39h5V25h5V13h3v18h5v14h5v12h5v15M60 13V3M58 31v41m8-24v24M53 44v28M82 72q13-19 3-47 21 14 19 47M86 36l14 6M88 49h12m-13 7h14M86 63h15M30 45v19"/>
    </>
  ),
};

export function Landmark({ slug }: { slug: string }) {
  if (!Object.hasOwn(landmarks, slug)) return <MapPin aria-hidden size={54}/>;
  return (
    <svg className="landmark" viewBox="0 0 120 84" fill="none" stroke="currentColor"
      strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="60" cy="44" r="39" fill="var(--sky)" stroke="none"/>
      <circle cx="83" cy="19" r="9" fill="#edbd66" stroke="none"/>
      <path d="M7 72h106M30 77h60"/>
      {landmarks[slug as keyof typeof landmarks]}
    </svg>
  );
}