'use client'

import { useEffect, useState } from 'react'
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { useInView } from 'react-intersection-observer'
import { boundaries, pose } from './motion'
import s from './Report.module.css'

const cuts = [0, ...boundaries, pose.length - 1]
const features = ['Elbow x', 'Elbow y', 'Wrist x', 'Wrist y', 'Elbow speed', 'Wrist speed', 'Elbow flexion']

function sampleRep(first: number, last: number) {
  const [, sx, sy] = pose[first]
  return Array.from({ length: 20 }, (_, j) => {
    const i = first + Math.round((last - first) * j / 19)
    const [angle, , , ex, ey, wx, wy] = pose[i]
    const before = pose[Math.max(first, i - 1)]
    const after = pose[Math.min(last, i + 1)]
    const dt = (i === first || i === last ? 1 : 2) / 60
    const speed = (col: number) =>
      Math.hypot(after[col] - before[col], after[col + 1] - before[col + 1]) / dt
    return [ex - sx, ey - sy, wx - sx, wy - sy, speed(3), speed(5), 180 - angle]
  })
}

// Scale each feature across all six curls so moving the window preserves contrast.
const samples = cuts.slice(1).map((end, i) => sampleRep(cuts[i], end))
const ranges = features.map((_, row) => {
  const values = samples.flat().map(sample => sample[row])
  return [Math.min(...values), Math.max(...values)]
})

function Matrix({ rep }: { rep: number }) {
  return (
    <svg viewBox="0 0 200 70" role="img" aria-label={`Rep ${rep + 1}, seven features sampled at twenty points`}>
      {samples[rep].map((sample, col) => sample.map((value, row) => {
        const [low, high] = ranges[row]
        const intensity = (value - low) / (high - low)
        return (
          <rect key={col * 7 + row} x={col * 10} y={row * 10} width="8.6" height="8.6" rx=".8"
            fill="currentColor" opacity={0.08 + 0.92 * intensity}>
            <title>{`${features[row]} · sample ${col + 1} · ${value.toFixed(1)} ${row < 4 ? 'px' : row < 6 ? 'px/s' : '°'}`}</title>
          </rect>
        )
      }))}
    </svg>
  )
}

export default function Architecture() {
  const [start, setStart] = useState(0)
  const [automatic, setAutomatic] = useState(false)
  const { ref, inView } = useInView({ threshold: 0.25 })
  const running = automatic && inView

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setAutomatic(!preference.matches)
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => setStart(current => (current + 1) % 4), 5500)
    return () => window.clearTimeout(timer)
  }, [running, start])

  function step(direction: number) {
    setStart(start + direction)
  }

  const windowReps = [start, start + 1, start + 2]
  return (
    <figure ref={ref} className={s.figure} data-running={running}>
      <div className={s.window}>
        <span>Sliding window</span>
        <button type="button" aria-label="Previous window" disabled={start === 0} onClick={() => step(-1)}>
          <ChevronLeft size={16} />
        </button>
        <span aria-live={automatic ? 'off' : 'polite'}>Reps {start + 1}–{start + 3}</span>
        <button type="button" aria-label="Next window" disabled={start === 3} onClick={() => step(1)}>
          <ChevronRight size={16} />
        </button>
      </div>
      <svg className={s.sequence} viewBox="0 0 600 106" aria-hidden="true">
        <rect className={s.selection} style={{ transform: `translateX(${100 * start}px)` }} y="1" width="300" height="65" rx="4" fill="var(--marker)" fillOpacity=".06"
          stroke="var(--marker)" vectorEffect="non-scaling-stroke" />
        {samples.map((rep, i) =>
          <polyline key={i} points={rep.map((sample, j) => `${100 * i + 5 + j * 90 / 19},${63 - sample[6] * .38}`).join(' ')}
            fill="none" stroke={windowReps.includes(i) ? 'var(--strong)' : 'var(--bar)'}
            strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        )}
        {windowReps.map((rep, i) => {
          const from = rep * 100 + 50
          const to = 100 + i * 200
          const d = `M${from} 66 C${from} 89 ${to} 80 ${to} 104`
          return (
            <g key={`${start}-${i}`} fill="none">
              <path d={d} stroke="var(--bar)" vectorEffect="non-scaling-stroke" />
              <path d={d} className={s.pulse} pathLength="1" />
            </g>
          )
        })}
      </svg>
      <div className={s.viewport}>
        <div className={s.strip} style={{ transform: `translateX(${-start * 100 / 3}%)` }}>
          {samples.map((_, rep) => (
            <div className={s.lane} key={rep} aria-hidden={!windowReps.includes(rep)}>
              <span>Rep {rep + 1}</span>
              <div className={s.matrix}>
                <Matrix rep={rep} />
                {windowReps.includes(rep) && <span className={s.scan} key={start} />}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className={s.lanes} key={`lanes-${start}`}>
        {windowReps.map((rep, i) => (
          <div className={s.lane} key={rep}>
            <ArrowDown size={16} />
            <div className={s.encoder}>Rep LSTM</div>
            <ArrowDown size={16} />
            <div className={s.cell}>
              <span>h<sub>{i + 1}</sub></span>
              {i < 2 && <ArrowRight size={18} />}
            </div>
          </div>
        ))}
      </div>
      <div className={s.flow} key={`flow-${start}`}>
        <span>Sequence LSTM</span>
        <ArrowRight size={16} />
        <span>Dropout</span>
        <ArrowRight size={16} />
        <span>Linear</span>
        <ArrowRight size={16} />
        <span>Reps left</span>
      </div>
    </figure>
  )
}
