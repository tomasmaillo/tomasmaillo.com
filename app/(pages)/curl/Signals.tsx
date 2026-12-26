'use client'

import { useEffect, useState } from 'react'
import { useInView } from 'react-intersection-observer'
import examples from './examples.json'
import { boundaries, pose } from './motion'
import Plot from './Plot'
import s from './Report.module.css'

// One middle rep from each of 24 recordings, scaled to a common box.
// Every rep is sampled at 48 points, independent of its original duration.
export function PoseGrid() {
  const { ref, inView } = useInView()
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (!inView || paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setStep(i => (i + 1) % 48), 70)
    return () => window.clearInterval(id)
  }, [inView, paused])
  return (
    <figure ref={ref} className={s.figure}>
      <button type="button" className={s.poses} aria-pressed={paused} aria-label="Pause motion of 24 tracked curls"
        onClick={() => setPaused(!paused)}>
        {examples.map((frames, i) => {
          const [sx, sy, ex, ey, wx, wy] = frames[(step + 7 * i) % frames.length]
          return (
            <svg key={i} viewBox="0 0 100 100" aria-hidden="true">
              <polyline points={frames.map(p => p.slice(4).join(',')).join(' ')}
                stroke="var(--bar)" strokeWidth="1.2" fill="none" strokeDasharray="2 3" />
              <polyline points={`${sx},${sy} ${ex},${ey} ${wx},${wy}`}
                fill="none" stroke="currentColor" strokeWidth="1.7" />
              <circle cx={sx} cy={sy} r="3" fill="currentColor" />
              <circle cx={ex} cy={ey} r="3" fill="currentColor" />
              <circle cx={wx} cy={wy} r="3.5" fill="var(--marker)" />
            </svg>
          )
        })}
      </button>
    </figure>
  )
}

// Rep three and the half-second around its end, in frames at 60 fps.
const start = boundaries[1]
const zoomStart = 564 - start
const end = 594 - start
const raw = pose.slice(start, start + end + 1).map(([angle]) => angle)
const x = (i: number) => i * 280 / end
const y = (angle: number) => (angle - 30) * 1.6
const zoomX = (i: number) => 360 + (i - zoomStart) * 280 / (end - zoomStart)
const zoomY = (angle: number) => (angle - 166) * 20

function smooth(sigma: number) {
  if (!sigma) return raw
  const radius = 4 * sigma
  const weights = Array.from({ length: 2 * radius + 1 }, (_, i) =>
    Math.exp(-0.5 * ((i - radius) / sigma) ** 2))
  const sum = weights.reduce((a, b) => a + b)
  // Include neighbouring frames outside the visible interval.
  return raw.map((_, i) => weights.reduce((value, w, j) =>
    value + w * pose[start + i + j - radius][0], 0) / sum)
}

function trace(angles: number[], zoom = false) {
  const offset = zoom ? zoomStart : 0
  return angles.slice(offset).map((angle, i) => {
    const px = zoom ? zoomX(i + offset) : x(i)
    const py = zoom ? zoomY(angle) : y(angle)
    return `${px.toFixed(2)},${py.toFixed(2)}`
  }).join(' ')
}

export function Smoothing() {
  const [sigma, setSigma] = useState(6)
  const filtered = smooth(sigma)
  const peak = filtered.indexOf(Math.max(...filtered.slice(zoomStart)), zoomStart)
  const time = ((start + peak) / 60).toFixed(2)
  return (
    <figure className={s.figure}>
      <div className={s.legend}>
        <span>Raw</span><span>Smoothed</span><output>Rep 3 · {time}s</output>
      </div>
      <div className={s.zoom}>
        <Plot viewBox="0 0 640 240" role="img"
          aria-label={`The third curl on the left and its ending magnified on the right. The smoothed elbow angle peaks at ${time} seconds.`}>
          {[30, 80, 130, 180].map(deg => (
            <g key={deg} transform={`translate(0 ${y(deg)})`}>
              <text x="0" dx="-.5em" dy=".35em" textAnchor="end">{deg}°</text>
              <path d="M0 0H280" className={s.rule} />
            </g>
          ))}
          {[166, 170, 174, 178].map(deg => (
            <g key={deg} transform={`translate(360 ${zoomY(deg)})`}>
              <text x="280" dx=".5em" dy=".35em">{deg}°</text>
              <path d="M0 0H280" className={s.rule} />
            </g>
          ))}
          <rect x={x(zoomStart)} y={y(166)} width={280 - x(zoomStart)} height={y(178) - y(166)}
            fill="var(--marker)" fillOpacity=".08" stroke="var(--marker)" strokeOpacity=".6" />
          <path d={`M280 ${y(166)}L360 0V240L280 ${y(178)}Z`} fill="currentColor" fillOpacity=".055" />
          <polyline points={trace(raw)} fill="none" stroke="var(--bar)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <polyline points={trace(filtered)} fill="none" stroke="var(--marker)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <polyline points={trace(raw, true)} fill="none" stroke="var(--bar)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          {raw.slice(zoomStart).map((angle, i) =>
            <circle key={i} cx={zoomX(zoomStart + i)} cy={zoomY(angle)} r="2.5" fill="currentColor" />
          )}
          <path d={`M${zoomX(peak)} 0V240`} stroke="var(--marker)" strokeDasharray="3 4" opacity=".6" />
          <polyline points={trace(filtered, true)} fill="none" stroke="var(--marker)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <g fill="var(--marker)" stroke="hsl(var(--background))" strokeWidth="1.5">
            <circle cx={x(peak)} cy={y(filtered[peak])} r="5" />
            <circle cx={zoomX(peak)} cy={zoomY(filtered[peak])} r="5" />
          </g>
          {[0, 280, 360, 640].map((px, i) => (
            <text key={px} x={px} y="240" dy="1.8em" textAnchor={i % 2 ? 'end' : 'start'}>
              {((start + [0, end, zoomStart, end][i]) / 60).toFixed(1)}s
            </text>
          ))}
        </Plot>
      </div>
      <label className={s.smoothing}>
        <span>σ = {sigma} {sigma === 1 ? 'frame' : 'frames'}</span>
        <input type="range" min="0" max="8" value={sigma} aria-label="Gaussian smoothing in frames"
          onChange={event => setSigma(event.target.valueAsNumber)} />
      </label>
    </figure>
  )
}
