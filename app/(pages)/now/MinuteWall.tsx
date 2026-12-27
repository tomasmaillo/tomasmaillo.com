import Image from 'next/image'

// Coordinates in the 720 × 900 render. Each line ends level with its label.
const parts = [
  { label: 'Holes for the optional diffuser', path: 'M562 101', row: 112 },
  { label: '1,440 amber LEDs', path: 'M462 290', row: 290 },
  { label: 'Touch strip', path: 'M379 642 H510', row: 425 },
  { label: 'Radar', path: 'M425 713 H535', row: 560 },
  { label: 'Wire stand', path: 'M570 740', row: 695 },
  { label: 'USB-C', path: 'M323 714 L400 830', row: 830 },
]

const lines = parts.map(({ path, row }) => `${path} L635 ${row} H720`).join(' ')

export default function MinuteWall() {
  return (
    <figure className="relative text-sm">
      <div className="relative aspect-[600/900] w-[44%]">
        <Image
          src="/now/spain-2026/minute-wall-stand.webp"
          alt="Minute Wall showing the minutes left today as scattered points of amber light"
          fill
          unoptimized
          className="rounded-sm object-cover"
        />
        <svg
          aria-hidden="true"
          viewBox="60 0 600 900"
          className="absolute inset-0 size-full overflow-visible"
          fill="none"
          strokeLinejoin="round">
          <path d={lines} stroke="var(--now-paper)" strokeWidth="2.5" strokeOpacity="0.7" vectorEffect="non-scaling-stroke" />
          <path d={lines} stroke="currentColor" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      {parts.map(({ label, row }) => (
        <span
          key={label}
          className="absolute left-[51%] -translate-y-1/2"
          style={{ top: `${row / 9}%` }}>
          {label}
        </span>
      ))}
    </figure>
  )
}
