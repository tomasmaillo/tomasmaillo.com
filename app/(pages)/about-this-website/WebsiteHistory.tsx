'use client'

import * as Dialog from '@radix-ui/react-dialog'
import Image from 'next/image'
import { type CSSProperties, useEffect, useState } from 'react'
import { useInView } from 'react-intersection-observer'

import styles from './WebsiteHistory.module.css'

const years = [2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018]

export default function WebsiteHistory() {
  const [index, setIndex] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [origin, setOrigin] = useState('')
  const [playing, setPlaying] = useState(false)
  const { ref, inView } = useInView({ threshold: 0.5 })

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setPlaying(!motion.matches)
    update()
    motion.addEventListener('change', update)
    return () => motion.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!playing || !inView || expanded) return
    const timer = setTimeout(() => setIndex((index + 1) % years.length), 4500)
    return () => clearTimeout(timer)
  }, [playing, inView, index, expanded])

  function enlarge(button: HTMLButtonElement) {
    const rect = button.getBoundingClientRect()
    const x = rect.left + rect.width / 2 - window.innerWidth / 2
    const y = rect.top + rect.height / 2 - window.innerHeight / 2
    const width = Math.min(window.innerWidth, window.innerHeight * 1.6) * 0.88
    setOrigin(`translate(${x}px, ${y}px) skewY(8deg) scaleX(.92) scale(${rect.width / width / .92})`)
    setExpanded(true)
  }

  return (
    <figure ref={ref} aria-label="Previous versions of tomasmaillo.com" className="my-8">
      <div className="relative isolate aspect-[1.55]">
        {years.map((year, i) => {
          const offset = (i - index + years.length) % years.length
          const depth = offset === years.length - 1 ? -1 : offset
          const position = Math.min(depth, 3)
          const visible = depth >= 0 && depth < 4
          const src = `/website-history/${year}.webp`
          return (
            <button
              key={year}
              type="button"
              disabled={!visible}
              onClick={event => {
                if (depth === 0) enlarge(event.currentTarget)
                else setIndex(i)
              }}
              aria-label={`${depth === 0 ? 'Enlarge' : 'Show'} the ${year} screenshot`}
              aria-haspopup={depth === 0 ? 'dialog' : undefined}
              aria-hidden={!visible}
              className="aria-[haspopup=dialog]:cursor-zoom-in aria-[haspopup=dialog]:motion-safe:hover:[scale:1.035] absolute left-0 top-[21%] w-[72%] overflow-hidden rounded-lg bg-background shadow-lg ring-1 ring-black/10 motion-safe:duration-700 motion-safe:transition-[transform,opacity,scale] motion-safe:ease-out"
              style={{
                zIndex: -depth,
                pointerEvents: visible ? 'auto' : 'none',
                transitionDelay: depth < 4 ? `${(depth + 1) * 45}ms` : '0ms',
                transform: `translate(${position * 12}%, ${position * -5}%) skewY(8deg) scaleX(.92)`,
                opacity: visible ? 1 : 0,
              }}>
              <Image
                src={src}
                alt=""
                width={1280}
                height={800}
                unoptimized
                draggable={false}
                className="motion-safe:transition-opacity motion-safe:duration-200"
                style={{ opacity: 1 - Math.max(position, 0) * 0.1 }}
              />
            </button>
          )
        })}
      </div>
      <figcaption className="mt-3 text-center text-sm tabular-nums text-muted">
        {years[index]}
      </figcaption>
      <Dialog.Root open={expanded} onOpenChange={setExpanded}>
        <Dialog.Portal>
          <Dialog.Overlay className={styles.backdrop} />
          <Dialog.Content
            aria-describedby={undefined}
            className={styles.viewer}
            style={{ '--origin': origin } as CSSProperties}>
            <Dialog.Title className="sr-only">My homepage in {years[index]}</Dialog.Title>
            <Dialog.Close className="grid size-full cursor-zoom-out place-items-center outline-none" aria-label="Close screenshot">
              <Image
                src={`/website-history/${years[index]}.webp`}
                alt={`My homepage in ${years[index]}`}
                width={1280}
                height={800}
                unoptimized
                draggable={false}
                className="w-[min(88vw,140.8dvh)] rounded-xl shadow-2xl"
              />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </figure>
  )
}
