'use client'

import { useEffect, useRef, useState } from 'react'

export default function Objects() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const tooltip = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const element = canvas.current!
    const context = element.getContext('webgl2', {
      alpha: true,
      antialias: true,
    })
    if (!context) return

    const controller = new AbortController()
    const { signal } = controller
    element.addEventListener(
      'webglcontextlost',
      () => {
        controller.abort()
        setLive(false)
      },
      { signal },
    )

    import('./render')
      .then(async ({ render }) => {
        if (signal.aborted) return
        await render(element, context, tooltip.current!, signal)
        if (!signal.aborted) setLive(true)
      })
      .catch((error) => {
        if (!signal.aborted) console.error(error)
      })

    return () => controller.abort()
  }, [])

  return (
    <div
      className={`aspect-[2/1] w-[min(105vw,68rem,136dvh)] shrink-0 bg-contain bg-no-repeat ${live ? '' : "bg-[url('/404.webp')]"}`}>
      <canvas
        ref={canvas}
        tabIndex={live ? 0 : -1}
        aria-label="Objects arranged as 404. Use the arrow keys to explore stories and Enter to open one."
        aria-describedby="object-reference"
        className={`h-full w-full rounded-lg focus-visible:-outline-offset-4 focus-visible:outline-accent ${live ? 'touch-none' : 'invisible'}`}
      />
      <div
        ref={tooltip}
        id="object-reference"
        role="group"
        aria-live="polite"
        hidden
        className="fixed z-10 w-max max-w-[min(15rem,90vw)] rounded-md bg-foreground px-3 py-2 text-balance text-center text-xs leading-snug text-background shadow-lg motion-safe:animate-in motion-safe:fade-in">
        <span />
        <a className="mt-1 block font-medium underline decoration-current/40 underline-offset-2 hover:decoration-current focus-visible:outline-current" />
      </div>
    </div>
  )
}
