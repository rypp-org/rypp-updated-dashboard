import Image from "next/image"
import Link from "next/link"

export function LogoMark({ className = "h-24" }: { className?: string }) {
  return (
    <Image
      src="/images/logo.png"
      alt=""
      width={865}
      height={512}
      className={`w-auto object-contain ${className}`}
      aria-hidden
    />
  )
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="RYPP home"
      className="inline-flex flex-col leading-none"
    >
      <LogoMark />
    </Link>
  )
}
