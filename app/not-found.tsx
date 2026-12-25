import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import Objects from './_not-found/Objects'

export const metadata = { title: '404 – Page not found – Tomas Maillo' }

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background py-1">
      <Objects />
      <h1 className="font-editorialNew text-3xl">
        <span className="sr-only">404 – </span>Page not found
      </h1>
      <Link
        href="/"
        className="group mt-3 inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors hover:text-accent hover:no-underline focus-visible:outline-accent">
        <ArrowLeft
          aria-hidden="true"
          strokeWidth={1.75}
          className="size-4 motion-safe:transition-transform motion-safe:group-hover:-translate-x-0.5"
        />
        Back home
      </Link>
    </main>
  )
}
