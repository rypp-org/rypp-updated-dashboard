"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Flame,
  Heart,
  Share2,
  Star,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  Calendar,
  Clock,
  ShieldCheck,
  CreditCard,
  Headphones,
  Headset,
  ArrowRight,
  Wrench,
  Droplets,
  Shield,
  Mountain,
  Compass,
  Route,
} from "lucide-react"
import {
  FAQ_LIST,
  TIME_SLOTS,
  VehicleDetail,
  type Vehicle,
} from "../../../_lib/vehiclesData"
import { Container } from "../../../_components/ui"

interface VehicleDetailPageContentProps {
  vehicle: VehicleDetail
  /** today / tomorrow / day-after, computed on the server so the date inputs hydrate consistently */
  dates: { today: string; pickup: string; drop: string }
  similarVehicles?: Vehicle[]
  city?: string
}

const FALLBACK = "/images/photos/v-himalayan.jpg"
// Apni snow-mountain wali photo ka path yahan dalein
const ROUTE_IMAGE = "/images/photos/red-mountains.jpg"
const HIGHLIGHT_ICONS = [Mountain, Compass, Route, ShieldCheck]
const SECTIONS = [
  ["overview", "Overview"],
  ["specifications", "Specifications"],
  ["similar", "Similar Vehicles"],
] as const
const ASSURANCES = [
  [Wrench, "Well Maintained", "Serviced on schedule"],
  [Droplets, "Clean & Sanitized", "Cleaned before pickup"],
  [Shield, "Insurance Covered", "Standard policy included"],
  [Headset, "Roadside Assistance", "Support during your trip"],
] as const

const src = (s?: string) => s?.trim() || FALLBACK
const money = (n: number) => `₹${n.toLocaleString("en-IN")}`
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)

/** "2026-12-31" + "10:00 AM" -> timestamp */
function toTime(date: string, time: string) {
  const [clock, period] = time.split(" ")
  const [h, m] = clock.split(":").map(Number)
  const hour = (h % 12) + (period === "PM" ? 12 : 0)
  const [y, mo, d] = date.split("-").map(Number)
  return Date.UTC(y, mo - 1, d, hour, m)
}

export function VehicleDetailPageContent({
  vehicle,
  dates,
  similarVehicles = [],
  city = "Hyderabad",
}: VehicleDetailPageContentProps) {
  const [index, setIndex] = useState(0)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const [section, setSection] = useState<string>("overview")
  const [pickupDate, setPickupDate] = useState(dates.pickup)
  const [pickupTime, setPickupTime] = useState("10:00 AM")
  const [dropDate, setDropDate] = useState(dates.drop)
  const [dropTime, setDropTime] = useState("10:00 AM")
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const gallery = vehicle.gallery?.length ? vehicle.gallery : [vehicle.image]
  const step = (n: number) =>
    setIndex((i) => (i + n + gallery.length) % gallery.length)

  const hours =
    (toTime(dropDate, dropTime) - toTime(pickupDate, pickupTime)) / 36e5
  const valid = hours > 0
  const days = valid ? Math.ceil(hours / 24) : 0
  const total = days * vehicle.pricePerDay

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: vehicle.name,
          url: window.location.href,
        })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch {
      // user ne share cancel kiya
    }
  }

  const goTo = (id: string) => {
    setSection(id)
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
  }

  const specs = [
    [
      ["Engine Capacity", vehicle.engineCapacity],
      ["Fuel Type", vehicle.fuelType],
      ["Transmission", vehicle.transmission],
      ["Mileage (Approx)", vehicle.mileage],
      ["Seating Capacity", vehicle.seatingCapacity],
    ],
    [
      ["Max Power", vehicle.maxPower],
      ["Max Torque", vehicle.maxTorque],
      ["Kerb Weight", vehicle.kerbWeight],
      ["Fuel Tank Capacity", vehicle.fuelTankCapacity],
      ["Braking System", vehicle.brakingSystem],
    ],
  ]

  const outlineBtn =
    "inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-medium shadow-xs hover:bg-gray-50"
  const arrowBtn =
    "absolute top-1/2 -translate-y-1/2 grid size-10 place-items-center rounded-full bg-white/90 shadow-md hover:bg-white"
  const heading = "text-xl sm:text-2xl font-bold text-ink"

  const field = (
    label: string,
    value: string,
    min: string,
    set: (v: string) => void,
  ) => (
    <label className="block min-w-0 p-3.5">
      <span className="block text-xs font-medium text-muted">{label}</span>
      <span className="mt-1 flex items-center gap-2">
        <Calendar className="size-4 shrink-0 text-muted" />
        <input
          type="date"
          value={value}
          min={min}
          onChange={(e) => e.target.value && set(e.target.value)}
          className="w-full min-w-0 bg-transparent text-sm text-ink"
        />
      </span>
    </label>
  )

  const timeField = (value: string, set: (v: string) => void) => (
    <label className="block border-l border-line p-3.5">
      <span className="block text-xs font-medium text-muted">TIME</span>
      <span className="mt-1 flex items-center gap-2">
        <Clock className="size-4 shrink-0 text-muted" />
        <select
          value={value}
          onChange={(e) => set(e.target.value)}
          className="w-full appearance-none bg-transparent text-sm text-ink"
        >
          {TIME_SLOTS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none size-4 shrink-0 text-muted" />
      </span>
    </label>
  )

  return (
    <div className="min-h-screen bg-gray-50/60 pb-16 text-ink">
      <Container className="pt-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm text-muted"
        >
          <Link href="/" className="hover:text-brand">
            Home
          </Link>
          <ChevronRight className="size-3.5" />
          <Link href="/vehicles" className="hover:text-brand">
            Vehicles
          </Link>
          <ChevronRight className="size-3.5" />
          <span>{cap(vehicle.category)}s</span>
          <ChevronRight className="size-3.5" />
          <span className="text-ink">{vehicle.name}</span>
        </nav>

        {/* Title row */}
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="text-2xl sm:text-3xl font-bold">{vehicle.name}</h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-brand">
                <Flame className="size-3.5" />{" "}
                {vehicle.badge || "Popular Choice"}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted">
              {cap(vehicle.category)}s · {city}
            </p>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={share} className={outlineBtn}>
              <Share2 className="size-4" /> {copied ? "Link copied" : "Share"}
            </button>
            <button
              type="button"
              onClick={() => setSaved((v) => !v)}
              aria-pressed={saved}
              className={outlineBtn}
            >
              <Heart
                className={`size-4 ${saved ? "fill-brand text-brand" : ""}`}
              />{" "}
              {saved ? "Saved" : "Save"}
            </button>
          </div>
        </div>

        {/* Gallery + booking card */}
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-5">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-gray-100">
              <Image
                src={src(gallery[index])}
                alt={`${vehicle.name} view ${index + 1}`}
                fill
                priority
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous image"
                className={`${arrowBtn} left-5`}
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next image"
                className={`${arrowBtn} right-5`}
              >
                <ChevronRight className="size-5" />
              </button>
              <span className="absolute bottom-5 right-5 rounded-lg bg-black/70 px-3 py-1.5 text-xs text-white">
                {index + 1} / {gallery.length}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2 sm:gap-4">
              {gallery.map((img, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setIndex(i)}
                  aria-label={`Show image ${i + 1}`}
                  className={`relative aspect-video overflow-hidden rounded-lg border-2 ${i === index ? "border-brand" : "border-transparent opacity-70 hover:opacity-100"}`}
                >
                  <Image
                    src={src(img)}
                    alt=""
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <aside className="space-y-5 rounded-2xl border border-line bg-white p-5 shadow-lg sm:p-8 lg:sticky lg:top-28">
            <p>
              <span className="text-3xl font-bold">
                {money(vehicle.pricePerDay)}
              </span>
              <span className="text-muted"> / day</span>
            </p>
            <p className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              <CircleCheck className="size-5 shrink-0" /> Free cancellation up
              to 24 hours
            </p>

            <div className="divide-y divide-line rounded-xl border border-line">
              <div className="grid grid-cols-[minmax(0,1fr)_140px]">
                {field("PICKUP DATE", pickupDate, dates.today, setPickupDate)}
                {timeField(pickupTime, setPickupTime)}
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_140px]">
                {field("DROP-OFF DATE", dropDate, pickupDate, setDropDate)}
                {timeField(dropTime, setDropTime)}
              </div>
            </div>

            {valid ? (
              <div>
                <div className="flex justify-between border-b border-line pb-4 text-sm text-muted">
                  <span>
                    {money(vehicle.pricePerDay)} × {days}{" "}
                    {days === 1 ? "day" : "days"}
                  </span>
                  <span>{money(total)}</span>
                </div>
                <div className="flex justify-between pt-4 text-lg font-bold">
                  <span>Total</span>
                  <span>{money(total)}</span>
                </div>
                <p className="text-xs text-muted">Taxes shown at checkout</p>
              </div>
            ) : (
              <p role="alert" className="text-sm text-brand">
                Drop-off pickup ke baad ka hona chahiye.
              </p>
            )}

            {valid ? (
              <Link
                href={`/vehicles/${vehicle.id}/book?${new URLSearchParams({ pickup: pickupDate, pickupTime, drop: dropDate, dropTime })}`}
                className="flex items-center justify-center gap-2 rounded-xl bg-brand py-4 font-semibold text-white hover:bg-brand-dark"
              >
                Book Now <ArrowRight className="size-4" />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="w-full rounded-xl bg-gray-300 py-4 font-semibold text-white"
              >
                Book Now
              </button>
            )}

            <div className="grid grid-cols-3 gap-2 border-t border-line pt-6 text-center text-xs text-muted">
              {(
                [
                  [ShieldCheck, "Secure booking"],
                  [CreditCard, "Multiple payments"],
                  [Headphones, "24/7 support"],
                ] as const
              ).map(([Icon, text]) => (
                <div key={text} className="flex flex-col items-center gap-2">
                  <Icon className="size-6 text-brand" />
                  {text}
                </div>
              ))}
            </div>
          </aside>
        </div>

        {/* Section tabs */}
        <nav
          aria-label="Vehicle sections"
          className="mt-14 flex gap-8 overflow-x-auto border-b border-line"
        >
          {SECTIONS.map(([id, label]) => (
            <button
              type="button"
              key={id}
              onClick={() => goTo(id)}
              className={`-mb-px whitespace-nowrap border-b-2 px-1 py-3 text-sm ${section === id ? "border-brand font-semibold text-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Overview */}
        <section
          id="overview"
          className="scroll-mt-28 grid items-start gap-10 py-12 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]"
        >
          <div>
            <h2 className={heading}>About This {cap(vehicle.category)}</h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-muted">
              {vehicle.aboutText}
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {vehicle.highlights.map((h, i) => {
                const Icon = HIGHLIGHT_ICONS[i % HIGHLIGHT_ICONS.length]
                return (
                  <div
                    key={h.title}
                    className="flex items-center gap-4 rounded-xl border border-line bg-white p-5"
                  >
                    <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-gray-50">
                      <Icon className="size-6" />
                    </span>
                    <div>
                      <h3 className="font-semibold">{h.title}</h3>
                      <p className="mt-1 text-sm text-muted">{h.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <figure>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
              <Image
                src={ROUTE_IMAGE}
                alt="Mountain touring route"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-right text-xs text-muted">
              Spiti &amp; Himalayan touring route
            </figcaption>
          </figure>
        </section>

        {/* Specifications */}
        <section
          id="specifications"
          className="scroll-mt-28 border-b border-line pb-12"
        >
          <h2 className={heading}>Specifications</h2>
          <div className="mt-6 grid items-stretch gap-8 lg:grid-cols-[minmax(0,2.35fr)_minmax(0,1fr)]">
            <div className="grid rounded-xl border border-line bg-white px-5 text-sm shadow-xs sm:grid-cols-2">
              {specs.map((column, c) => (
                <dl
                  key={c}
                  className={`divide-y divide-line/60 ${c ? "sm:border-l sm:border-line sm:pl-5" : "sm:pr-5"}`}
                >
                  {column.map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-3 py-4"
                    >
                      <dt className="text-muted">{label}</dt>
                      <dd className="text-right font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
              ))}
            </div>
            <ul className="divide-y divide-line rounded-xl border border-line bg-white px-5 shadow-xs">
              {ASSURANCES.map(([Icon, title, desc]) => (
                <li key={title} className="flex items-center gap-4 py-3.5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-gray-50">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold">{title}</h3>
                    <p className="text-xs text-muted">{desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Similar vehicles */}
        <section id="similar" className="scroll-mt-28 pt-12">
          <div className="flex items-center justify-between">
            <h2 className={heading}>Similar Vehicles</h2>
            <Link
              href="/vehicles"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand"
            >
              View all <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similarVehicles.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                href={`/vehicles/${item.id}`}
                className="overflow-hidden rounded-xl border border-line bg-white shadow-xs hover:shadow-md"
              >
                <div className="relative aspect-[5/3]">
                  <Image
                    src={src(item.image)}
                    alt={item.name}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <h3 className="truncate font-semibold">{item.name}</h3>
                  <p className="text-sm text-muted">{cap(item.category)}</p>
                  <p className="mt-3 flex items-center gap-1.5 text-sm">
                    <Star className="size-4 fill-amber-400 text-amber-400" />
                    {item.rating}{" "}
                    <span className="text-muted">({item.reviews})</span>
                  </p>
                  <p className="mt-4 border-t border-line pt-4">
                    <span className="font-bold">{money(item.pricePerDay)}</span>
                    <span className="text-muted"> / day</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="pt-14">
          <h2 className={heading}>Frequently Asked Questions</h2>
          <div className="mt-6 grid items-start gap-4 md:grid-cols-2">
            {FAQ_LIST.map((faq, i) => (
              <div
                key={faq.question}
                className="rounded-xl border border-line bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left text-sm font-semibold"
                >
                  {faq.question}
                  {openFaq === i ? (
                    <ChevronUp className="size-4 shrink-0" />
                  ) : (
                    <ChevronDown className="size-4 shrink-0" />
                  )}
                </button>
                {openFaq === i && (
                  <p className="px-4 pb-4 text-sm text-muted">{faq.answer}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* --- BOTTOM CTA BANNER --- */}
        <div className="mt-14 relative overflow-hidden rounded-2xl bg-ink p-6 sm:p-8 shadow-lg border border-line">
          <Image
            src="/images/photos/red-mountains.jpg"
            alt="Scenic highway banner"
            fill
            sizes="100vw"
            className="object-cover opacity-30"
          />
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                Ready for Your Next Adventure?
              </h3>
              <p className="mt-1 text-xs text-white/70">
                Book now and hit the road with RYPP.
              </p>
            </div>
            <Link
              href="/vehicles"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-xs font-semibold text-white shadow-md hover:bg-brand-dark transition shrink-0"
            >
              Explore More Vehicles <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </Container>
    </div>
  )
}
