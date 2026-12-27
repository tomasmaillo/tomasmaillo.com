'use client'

import { useEffect, useRef, useState } from 'react'
import { observe } from 'react-intersection-observer'

type NowVideoProps = {
  file: string
  width: number
  height: number
  'aria-label': string
  className: string
}

export default function NowVideo({ file, className, 'aria-label': label, width, height }: NowVideoProps) {
  const ref = useRef<HTMLVideoElement>(null)
  const userPaused = useRef(false)
  const [playing, setPlaying] = useState(false)

  function togglePlayback() {
    const video = ref.current!
    userPaused.current = !video.paused
    if (video.paused) void video.play().catch(() => {})
    else video.pause()
  }

  useEffect(() => {
    const video = ref.current!
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inView = false

    const update = () => {
      // Enable native autoplay only in view so it doesn't preload the whole archive.
      video.autoplay = inView && !document.hidden && !reducedMotion.matches && !userPaused.current
      if (video.autoplay) void video.play().catch(() => {})
      else video.pause()
    }

    const unobserve = observe(video, (visible) => {
      inView = visible
      update()
    })
    document.addEventListener('visibilitychange', update)
    reducedMotion.addEventListener('change', update)

    return () => {
      unobserve()
      document.removeEventListener('visibilitychange', update)
      reducedMotion.removeEventListener('change', update)
      video.pause()
    }
  }, [file])

  return (
    <button
      type="button"
      className={className}
      aria-label={`${playing ? 'Pause' : 'Play'} video – ${label}`}
      onClick={togglePlayback}>
      <video
        key={file}
        ref={ref}
        width={width}
        height={height}
        className="h-auto w-full rounded-[inherit]"
        src={`/now/${file}.mp4`}
        poster={`/now/${file}.webp`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        loop
        muted
        playsInline
        preload="none"
      />
    </button>
  )
}
