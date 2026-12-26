'use client'

import { useEffect, useState } from 'react'
import { useInView } from 'react-intersection-observer'
import { Pause, Play } from 'lucide-react'
import sets from './sets.json'
import Plot from './Plot'
import s from './Report.module.css'

// First two recordings in the saved test split containing at least eight reps.
// Each has six predictions, starting after the first three-rep window.
const x = (index: number) => index * 72
const y = (left: number) => 150 - 30 * left

export default function TestSets() {
  const { ref, inView } = useInView({ threshold: 0.25 })
  const [selected, setSelected] = useState(0)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const { total, estimates, seconds, frames } = sets[selected]
  const end = seconds[5]

  useEffect(() => {
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  useEffect(() => {
    if (!playing || !inView) return
    const id = window.setInterval(() => {
      // Hold the final comparison for a second before replaying.
      setTime(t => t >= end + 4 ? 0 : t + 0.16)
    }, 40)
    return () => window.clearInterval(id)
  }, [playing, inView, end])

  const index = seconds.filter(t => t <= time).length - 1
  const movement = frames[Math.min(4, index)]
  const progress = index === 5 ? 1 : (time - seconds[index]) / (seconds[index + 1] - seconds[index])
  const [sx, sy, ex, ey, wx, wy] = movement[Math.round(progress * (movement.length - 1))]
  const rep = total - 5 + index
  const label = `After rep ${rep}: ${estimates[index].toFixed(1)} estimated, ${total - rep} actual reps left`

  return (
    <figure ref={ref} className={s.figure} aria-label="Predictions on held-out sets">
      <div className={s.switcher}>
        {sets.map((set, i) => (
          <button type="button" key={set.total} aria-pressed={i === selected}
            onClick={() => { setSelected(i); setTime(0) }}>
            Set {i === 0 ? 'A' : 'B'} · {set.total} reps
          </button>
        ))}
      </div>
      <div className={s.comparison}>
        <svg viewBox="0 0 200 200" aria-label="Tracked arm movement at four times recorded speed" role="img">
          <polyline points={movement.map(f => f.slice(4).join(',')).join(' ')}
            fill="none" stroke="var(--bar)" strokeDasharray="2 4" />
          <polyline points={`${sx},${sy} ${ex},${ey} ${wx},${wy}`}
            stroke="var(--strong)" strokeWidth="2" fill="none" />
          <circle cx={sx} cy={sy} fill="var(--strong)" r="4" />
          <circle cx={ex} cy={ey} fill="var(--strong)" r="4" />
          <circle cx={wx} cy={wy} fill="var(--marker)" r="5" />
        </svg>
        <div className={s.outcomes}>
          <div className={s.readout}>
            <span>After rep {rep}</span>
            <span>Actual {total - rep}</span>
            <span>Estimate {estimates[index].toFixed(1)}</span>
          </div>
          <Plot viewBox="-35 -15 418 207" role="img" aria-label={label}>
            {[0, 1, 2, 3, 4, 5].map(i => (
              <g key={i}>
                <path d={`M0 ${y(i)}H360`} className={s.rule} />
                <text x="-12" y={y(i)} dy=".35em" textAnchor="end">{i}</text>
                <text x={x(i)} y="150" dy="1.5em" textAnchor="middle">{total - 5 + i}</text>
              </g>
            ))}
            <path d={`M${x(index)} 0V150`} stroke="var(--bar)" strokeDasharray="3 4" />
            {[ [5,4,3,2,1,0], estimates ].map((values, series) => (
              <g key={series} color={series ? 'var(--marker)' : 'var(--strong)'}>
                <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
                  fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                {values.map((v, i) => (
                  <circle key={i} cx={x(i)} cy={y(v)} r={index === i ? 5 : 2.8} fill="currentColor" />
                ))}
              </g>
            ))}
          </Plot>
        </div>
      </div>
      <div className={s.controls}>
        <button type="button" aria-label={playing ? 'Pause test set' : 'Play test set'}
          onClick={() => setPlaying(!playing)}>
          {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
        </button>
        <input type="range" min={0} max={end} step="0.001" value={Math.min(time, end)}
          aria-label="Test set position" aria-valuetext={label}
          style={{ backgroundSize: `${100 * Math.min(1, time / end)}% 2px, 100% 2px` }}
          onChange={event => setTime(event.target.valueAsNumber)} />
      </div>
    </figure>
  )
}
