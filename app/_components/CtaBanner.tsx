import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { images } from "../_lib/images"
import { Container } from "./ui"

export function CtaBanner() {
  return (
    <section
      className="relative overflow-hidden bg-ink text-white"
      aria-labelledby="cta-heading"
    >
      <Image
        src={images.cta}
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-[70%_50%]"
      />
      {/* left: solid dark so text is readable, fades into the photo on the right */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-ink from-25% via-ink/75 via-50% to-ink/10"
        aria-hidden
      />
      <div className="absolute inset-0 bg-black/10" aria-hidden />

      <Container className="relative">
        <div className="flex min-h-[240px] flex-col justify-center gap-8 py-12 md:min-h-[280px] md:flex-row md:items-center md:justify-between lg:min-h-[300px]">
          <div>
            <h2
              id="cta-heading"
              className="text-[26px] font-bold leading-tight tracking-tight sm:text-[32px] lg:text-[38px]"
            >
              Ready for Your Next Journey?
            </h2>
            <p className="mt-3 max-w-[460px] text-sm text-white/70 sm:text-base">
              Choose your ride and experience freedom like never before.
            </p>
            <Link
              href="#vehicles"
              className="mt-6 inline-flex items-center gap-2.5 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-dark"
            >
              Book Your Ride
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          <p
            className="hidden text-right text-[26px] font-medium leading-[1.3] text-white/75 md:block lg:text-[32px]"
            aria-hidden
          >
            Different Journeys.
            <br />A Brighter Tomorrow.
          </p>
        </div>
      </Container>
    </section>
  )
}
