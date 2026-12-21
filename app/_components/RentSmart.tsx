import Image from "next/image"
import { Briefcase, Building2, Car, Mountain } from "lucide-react"
import { images } from "../_lib/images"
import { Container, RedButton } from "./ui"

const uses = [
  { icon: Mountain, label: "Weekend Getaways" },
  { icon: Briefcase, label: "Business Travel" },
  { icon: Car, label: "Daily Commute" },
  { icon: Building2, label: "Exploring New Cities" },
]

export function RentSmart() {
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <Image
        src={images.bannerSunset}
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-[50%_60%]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/60 to-transparent" />

      <Container className="relative">
        <div className="flex flex-col justify-between gap-8 pb-6 pt-8 sm:pb-8 sm:pt-10 md:flex-row md:items-start">
          <div className="max-w-[520px]">
            <h2 className="text-[22px] font-bold leading-tight tracking-tight sm:text-[28px] lg:text-[34px]">
              Rent Smart.
              <br />
              Ride Happy.
            </h2>
            <p className="mt-2.5 text-[13px] leading-relaxed text-white/85 sm:mt-3 sm:text-sm sm:leading-6">
              Whether it&rsquo;s a quick city ride or a long road trip,
              <br className="hidden sm:block" /> RYPP makes vehicle rental
              simple, affordable and hassle-free.
            </p>
            <RedButton href="#vehicles" className="mt-5 sm:mt-6">
              Explore Vehicles
            </RedButton>
          </div>
          <p
            className="hidden text-right pt-2 text-[16px] font-medium leading-snug text-white/85 md:block lg:text-[20px]"
            aria-hidden
          >
            Good Rides.
            <br />
            Brighter Stories.
          </p>
        </div>
      </Container>

      <div className="relative border-t border-white/10 bg-ink/70 backdrop-blur-sm">
        <Container>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-3 py-4 lg:grid-cols-4">
            {uses.map(({ icon: Icon, label }) => (
              <li key={label} className="flex min-w-0 items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 sm:size-9">
                  <Icon
                    className="size-4 text-white"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                </span>
                <span className="min-w-0 text-[12px] font-semibold leading-snug sm:text-[13px]">
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </section>
  )
}
