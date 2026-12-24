import Link from 'next/link'
import { AsciiOrb } from '@/components/portfolio/ascii-orb'

export default function NotFound() {
  return (
    <div className="relative flex h-svh flex-col items-center justify-center overflow-hidden px-6 text-center font-mono">
      <div aria-hidden="true" className="site-backdrop pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-25">
        <div className="aspect-square h-full max-h-[78svh]">
          <AsciiOrb mode="intro" />
        </div>
      </div>
      <div className="relative flex flex-col items-center gap-4">
        <p className="text-sm text-primary">$ cd /this-page</p>
        <h1 className="text-6xl font-semibold tracking-tight sm:text-8xl">404</h1>
        <p className="text-sm text-muted-foreground">сектор не найден · sector not found</p>
        <Link
          href="/"
          className="mt-2 inline-flex items-center gap-2 border-b border-border pb-1 text-sm text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          <span className="text-primary">$</span> cd ~
        </Link>
      </div>
    </div>
  )
}
