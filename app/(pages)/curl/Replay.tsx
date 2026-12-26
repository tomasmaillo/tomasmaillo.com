'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { pose, boundaries } from './motion'
import Plot from './Plot'
import s from './Report.module.css'

const fps = 60
const last = pose.length - 1
// The clip ends at extension, without a subsequent curl to produce a local peak.
// Count the final rep once the elbow opens back to 160 degrees.
const finalExtension = pose.findLastIndex(([angle]) => angle < 160) + 1
const completions = [...boundaries, finalExtension]
const x = (frame: number) => 360 * frame / last
const y = (angle: number) => (angle - 30) * 0.96
const trace = pose.map(([angle], i) => `${x(i).toFixed(2)},${y(angle).toFixed(2)}`).join(' ')

function Arm({ frame }: { frame: number }) {
  const [angle, sx, sy, ex, ey, wx, wy] = pose[frame]
  function radial(a: number, b: number) {
    const k = 70 / Math.hypot(a - ex, b - ey)
    return `${ex + (a - ex) * k} ${ey + (b - ey) * k}`
  }
  const sweep = (sx - ex) * (wy - ey) > (sy - ey) * (wx - ex) ? 1 : 0
  return (
    <>
      <svg viewBox="20 354 660 820" aria-hidden="true" className={s.arm}>
        <path d={`M${ex} ${ey} L${radial(sx, sy)} A70 70 0 0 ${sweep} ${radial(wx, wy)} Z`}
          fill="currentColor" fillOpacity=".28" stroke="currentColor" strokeWidth="4" />
        <polyline points={`${sx},${sy} ${ex},${ey} ${wx},${wy}`} fill="none" stroke="white" strokeWidth="4" />
        {[[sx, sy], [ex, ey], [wx, wy]].map(([cx, cy], i) =>
          <circle key={i} cx={cx} cy={cy} r="10" stroke="white" strokeWidth="4" fill="#222" />
        )}
      </svg>
      <span className={s.angle} style={{ left: `min(calc(${100 * (ex - 20) / 660}% + 6px), 100% - 42px)`, top: `${100 * (ey - 354) / 820}%` }}>
        {Math.round(angle)}°
      </span>
    </>
  )
}

export default function Replay() {
  const clipId = useId()
  const video = useRef<HTMLVideoElement>(null)
  const userPaused = useRef(false)
  const [frame, setFrame] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const angle = pose[frame][0]
  const completed = completions.filter(end => frame >= end)

  useEffect(() => {
    const clip = video.current!
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        clip.pause()
      } else if (!userPaused.current) {
        // A browser may block autoplay. The play button still works.
        clip.play().catch(() => {})
      }
    })
    observer.observe(clip)
    return () => {
      observer.disconnect()
      clip.pause()
    }
  }, [])

  useEffect(() => {
    if (!playing) return
    const clip = video.current!
    let id: number
    function update() {
      if (clip.paused) return
      setFrame(Math.min(last, Math.floor(clip.currentTime * fps)))
      id = requestAnimationFrame(update)
    }
    update()
    return () => cancelAnimationFrame(id)
  }, [playing])

  function pause() {
    userPaused.current = true
    video.current!.pause()
  }

  function seek(f: number) {
    video.current!.currentTime = f / fps
    setFrame(f)
  }

  function toggle() {
    const clip = video.current!
    if (playing) return pause()
    userPaused.current = false
    if (frame === last) clip.currentTime = 0
    clip.play().catch(e => { if (e.name !== 'AbortError') setError(true) })
  }

  return (
    <figure className={s.figure}>
      <div className={s.player}>
        <button type="button" className={s.film} onClick={toggle} aria-label={playing ? 'Pause video' : 'Play video'}>
          <video ref={video} poster="/curl/curls.webp" muted loop playsInline preload="metadata"
            onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
            onError={() => setError(true)}>
            <source src="/curl/curls.mov" type='video/quicktime; codecs="hvc1"' />
            <source src="/curl/curls.webm" type='video/webm; codecs="vp9"' />
          </video>
          <Arm frame={frame} />
        </button>
        <div>
          <div className={s.readout}>
            <span>Elbow angle</span>
            <span><span className={s.count} key={completed.length}>{completed.length}</span> {completed.length === 1 ? 'rep' : 'reps'}</span>
          </div>
          <div className={s.chart}>
            <Plot viewBox="0 0 360 144" aria-hidden="true">
              {[30, 80, 130, 180].map(deg => (
                <g key={deg}>
                  <text x="0" dx="-.45em" y={y(deg)} dy=".35em" textAnchor="end">{deg}°</text>
                  <path d={`M0 ${y(deg)}h360`} stroke="var(--line)" />
                </g>
              ))}
              {completed.map(f => (
                <path key={f} d={`M${x(f)} 144V0`} className={s.boundary} strokeDasharray="2 4" />
              ))}
              {[0, 4, 8, 12, 16].map(t => <text key={t} x={x(t * fps)} y="144" dy="1.45em" textAnchor="middle">{t}s</text>)}
              <defs>
                <clipPath id={clipId}><rect width={x(frame)} height="144" /></clipPath>
              </defs>
              <polyline clipPath={`url(#${clipId})`} points={trace} stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" fill="none" strokeLinejoin="round" />
              <circle cx={x(frame)} cy={y(angle)} r="4" fill="var(--marker)" stroke="hsl(var(--background))" strokeWidth="2.5" />
            </Plot>
            <input className={s.hit} type="range" min={0} max={last} value={frame} tabIndex={-1}
              aria-hidden="true" onChange={event => seek(event.target.valueAsNumber)} />
          </div>
        </div>
        <div className={s.controls}>
          <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
          </button>
          <input type="range" min={0} max={last} value={frame} aria-label="Video position"
            aria-valuetext={`${(frame / fps).toFixed(2)} seconds, ${completed.length} reps complete, ${Math.round(angle)} degrees`}
            style={{ backgroundSize: `${100 * frame / last}% 2px, 100% 2px` }}
            onChange={event => seek(event.target.valueAsNumber)} />
        </div>
      </div>
      {error && <a href="/curl/curls.webm">Open the video directly</a>}
    </figure>
  )
}
