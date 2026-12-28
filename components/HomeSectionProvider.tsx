'use client'

import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const HomeSectionContext = createContext(false)

export function HomeSectionProvider({ children }: { children: ReactNode }) {
  const [fromBlog, setFromBlog] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    if (pathname === '/' || pathname === '/blog') setFromBlog(pathname === '/blog')
  }, [pathname])

  return <HomeSectionContext.Provider value={fromBlog}>{children}</HomeSectionContext.Provider>
}

export function useHomeSection() {
  return useContext(HomeSectionContext)
}
