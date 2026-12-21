import Image from "next/image"
import { images } from "../_lib/images"

export function Vision() {
  return (
    <div id="about" className="relative overflow-hidden bg-ink text-white">
      <Image
        src={images.vision}
        alt=""
        fill
        sizes="50vw"
        className="object-cover object-[50%_60%]"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/55 to-ink/10"
        aria-hidden
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent"
        aria-hidden
      />
      <div className="relative flex h-full min-h-[300px] max-w-[720px] flex-col justify-center px-5 py-8 sm:px-8 md:pr-10 lg:py-10 lg:pr-[max(2rem,calc((100vw-1328px)/2+2rem))]">
        <div className="max-w-[360px]">
          <h2 className="text-[22px] font-bold tracking-tight sm:text-[26px]">
            Our Vision
          </h2>
          <p className="mt-3 text-[13px] leading-6 text-white/85">
            To make mobility simple, reliable, and accessible for everyone —
            powering journeys across every city, town, and destination in India.
          </p>
        </div>
        <p
          className="pointer-events-none absolute bottom-6 right-6 hidden text-right text-[22px] font-medium leading-[1.25] text-white/90 lg:block"
          aria-hidden
        >
          A Greener.
          <br />
          Brighter India.
        </p>
      </div>
    </div>
  )
}
