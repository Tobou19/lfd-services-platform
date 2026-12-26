/** Visuels originaux (LFD), sans photo : remplacez-les par vos images quand elles sont prêtes. */
export function Art({ n = 0, className = '' }: { n?: number; className?: string }) {
  const g = '#0B5D34', k = n % 6;
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true" fill="none" stroke={g}>
      <rect width="400" height="400" fill="#EEF6F0" stroke="none" />
      {k === 0 && <><path d="M200 400V40" strokeWidth="2" />{Array.from({ length: 8 }, (_, i) => [-1, 1].map((d) => <path key={`${i}${d}`} d={`M200 ${380 - i * 40}q${d * (60 - i * 4)} -70 ${d * (150 - i * 14)} -50q${d * -40} 70 ${d * -(150 - i * 14)} 50`} strokeWidth="1.5" opacity={0.4 + i * 0.07} />))}</>}
      {k === 1 && Array.from({ length: 12 }, (_, i) => <circle key={i} cx="200" cy={400 - i * 6} r={20 + i * 27} strokeWidth="1.5" opacity={1 - i * 0.07} />)}
      {k === 2 && Array.from({ length: 16 }, (_, i) => <path key={i} d="M200 200Q255 110 200 20Q145 110 200 200" transform={`rotate(${i * 22.5} 200 200)`} strokeWidth="1.5" opacity={i % 2 ? 0.45 : 0.95} />)}
      {k === 3 && Array.from({ length: 13 }, (_, i) => <path key={i} d={`M0 ${40 + i * 27}Q120 ${-20 + i * 34} 200 ${70 + i * 24}T400 ${30 + i * 28}`} strokeWidth="1.5" opacity={0.2 + i * 0.06} />)}
      {k === 4 && Array.from({ length: 9 }, (_, i) => <rect key={i} x={200 - i * 19} y={200 - i * 19} width={i * 38} height={i * 38} transform={`rotate(${i * 7} 200 200)`} strokeWidth="1.5" opacity={1 - i * 0.08} />)}
      {k === 5 && Array.from({ length: 24 }, (_, i) => <path key={i} d="M200 200V-90" transform={`rotate(${i * 15} 200 200)`} strokeWidth={i % 3 ? 1 : 3} opacity={i % 3 ? 0.4 : 0.9} />)}
    </svg>
  );
}
