'use client'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { useHomeSection } from './HomeSectionProvider'

const BackLink = () => {
  const router = useRouter()
  const link = useRef<HTMLAnchorElement>(null)
  const fromBlog = useHomeSection()
  const label = fromBlog ? 'Back to blog' : 'Back to home'

  useEffect(() => {
    const goBack = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const isEditing =
        target?.isContentEditable ||
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT'

      if (event.key === 'Escape' && !event.defaultPrevented && !isEditing) {
        link.current?.click()
      }
    }

    window.addEventListener('keydown', goBack)
    return () => window.removeEventListener('keydown', goBack)
  }, [])

  return (
    <div className="pb-6">
      <Link
        ref={link}
        href={fromBlog ? '/blog' : '/'}
        onNavigate={(event) => {
          if (fromBlog) {
            event.preventDefault()
            router.back()
          }
        }}
        aria-label={label}
        title={`${label} (Esc)`}
        className="relative block size-5 text-foreground !no-underline outline-none before:absolute before:-left-[13.5px] before:-top-2.5 before:size-10 before:rounded-[0.8rem] before:transition-colors before:duration-200 hover:before:bg-card focus-visible:before:ring-2 focus-visible:before:ring-ring focus-visible:before:ring-offset-2 focus-visible:before:ring-offset-background">
        <ArrowLeft aria-hidden="true" viewBox="4 0 24 24" className="relative size-5" strokeWidth={1.75} />
      </Link>
    </div>
  )
}

export default BackLink
