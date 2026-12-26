'use client'

import { useEffect, useRef, type SVGProps } from 'react'

// Keep text at the article's 14px size while the SVG geometry scales.
export default function Plot(props: SVGProps<SVGSVGElement>) {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const svg = ref.current!
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width
      if (width) svg.style.fontSize = `${14 * svg.viewBox.baseVal.width / width}px`
    })
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])
  return <svg {...props} ref={ref} />
}
