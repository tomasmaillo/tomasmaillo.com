'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState, type CSSProperties } from 'react'
import styles from './Snowfall.module.css'

const delayMs = 30_000
const storageKey = 'snow-visible-ms'

export default function Snowfall() {
  const pathname = usePathname()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const month = new Date().getMonth()
    if (month !== 11 && month !== 0) return

    // Keep time across both client-side navigation and ordinary links in this tab.
    let elapsed = 0
    try {
      elapsed = Number(sessionStorage.getItem(storageKey)) || 0
    } catch {
      // Storage can be blocked. Keep timing this visit in memory.
    }
    let started: number | undefined
    let timer: number

    const update = () => {
      window.clearTimeout(timer)
      if (document.hidden) {
        if (started !== undefined) {
          elapsed = Math.min(delayMs, elapsed + performance.now() - started)
          try {
            sessionStorage.setItem(storageKey, String(elapsed))
          } catch {
            // Snow is optional and should never interrupt navigation.
          }
          started = undefined
        }
        setReady(false)
        return
      }

      started = performance.now()
      if (elapsed >= delayMs) setReady(true)
      else timer = window.setTimeout(() => setReady(true), delayMs - elapsed)
    }

    update()
    document.addEventListener('visibilitychange', update)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return ready && pathname === '/' ? <Flakes /> : null
}

function Flakes() {
  const [flakes] = useState(() =>
    Array.from({ length: 36 }, (_, i) => {
      const size = 2 + Math.random() * 3
      const duration = 12 + Math.random() * 12
      return {
        left: `${(i % 18 + Math.random()) * 100 / 18}%`,
        width: size,
        height: size,
        opacity: size / 6,
        '--drift': `${8 + Math.random() * 24}px`,
        animationDuration: `${duration}s, ${3 + Math.random() * 4}s`,
        animationDelay: `-${Math.random() * duration}s`,
      } as CSSProperties
    }),
  )

  return (
    <div aria-hidden="true" className={styles.snow}>
      {flakes.map((style, i) => <span key={i} style={style} />)}
    </div>
  )
}
