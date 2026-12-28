"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { ArrowRight, Calendar, Car, MapPin } from "lucide-react"
import { useLocation } from "../_context/LocationContext"
import { Container } from "./ui"

// Sliding photos in public/images/photos. Add hero-5 etc. here as new lines.
const SLIDES = [
  { src: "/images/photos/hero-1.png", alt: "RYPP rental photo 1" },
  { src: "/images/photos/hero-2.png", alt: "RYPP rental photo 2" },
  { src: "/images/photos/hero-3.png", alt: "RYPP rental photo 3" },
  { src: "/images/photos/hero-4.png", alt: "RYPP rental photo 4" },
  { src: "/images/photos/hero-5.png", alt: "RYPP rental photo 5" },
  { src: "/images/photos/hero-6.png", alt: "RYPP rental photo 6" },
]

const TILTS = ["-rotate-6", "-rotate-3", "rotate-2", "-rotate-3", "rotate-6"]

// Use your real numbers here
const STATS = ["1K+ Happy Riders", "50+ Vehicles", "4.8★ Average Rating"]

const TABS = [
  { label: "Bikes", type: "bikes-scooters", category: "bike" },
  { label: "Scooters", type: "bikes-scooters", category: "scooter" },
  { label: "Cars", type: "cars", category: "" },
]

const fieldClass =
  "flex h-12 w-full min-w-0 items-center gap-3 rounded-lg border border-line bg-white px-4 text-left text-[14px] text-ink focus-within:border-brand focus-within:ring-1 focus-within:ring-brand"

const dateInputClass =
  "mt-1 h-11 w-full rounded-lg border border-line px-3 text-[13px] focus:border-brand focus:outline-none"

/** Current local time in the format datetime-local expects. */
function localNow() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

function formatShort(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  })
}

function PhotoMarquee() {
  // Each half holds the list twice so wide screens never show a gap
  const half = [...SLIDES, ...SLIDES]
  const track = [...half, ...half]

  return (
    <div className="rypp-marquee mt-10 overflow-hidden pt-6 lg:mt-16">
      <style>{`
        @keyframes rypp-slide { to { transform: translateX(-50%); } }
        .rypp-track { animation: rypp-slide 60s linear infinite; }
        .rypp-marquee:hover .rypp-track { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) {
          .rypp-track { animation: none; }
          .rypp-marquee { overflow-x: auto; }
        }
      `}</style>
      <div className="rypp-track flex w-max">
        {track.map((s, i) => (
          <div
            key={i}
            className="px-2 pb-8 sm:px-3"
            aria-hidden={i >= SLIDES.length}
          >
            <div
              className={`rounded-2xl bg-white p-1.5 shadow-[0_20px_40px_-20px_rgba(15,23,42,0.35)] transition-transform duration-500 hover:-translate-y-3 hover:rotate-0 sm:p-2 ${TILTS[i % TILTS.length]}`}
            >
              <div className="relative h-56 w-44 overflow-hidden rounded-xl sm:h-72 sm:w-60 lg:h-[320px] lg:w-[270px]">
                <Image
                  src={s.src}
                  alt={s.alt}
                  fill
                  loading="eager"
                  sizes="(min-width: 1024px) 270px, 240px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Hero() {
  const router = useRouter()
  const { city, setCity, availableCities } = useLocation()
  const [tab, setTab] = useState("Cars")
  const [place, setPlace] = useState("")
  const [pickup, setPickup] = useState("")
  const [dropoff, setDropoff] = useState("")
  const [datesOpen, setDatesOpen] = useState(false)
  const [dateError, setDateError] = useState("")
  const [placeError, setPlaceError] = useState("")
  const datesRef = useRef<HTMLDivElement>(null)

  // Close the date panel on outside click or Escape
  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (datesRef.current && !datesRef.current.contains(e.target as Node))
        setDatesOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setDatesOpen(false)
    }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [])

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const typed = place.trim().toLowerCase()
    const match = availableCities.find((c) => c.toLowerCase() === typed)
    if (typed && !match) {
      setPlaceError("Choose a city from the list.")
      return
    }
    if (pickup && dropoff && dropoff <= pickup) {
      setDateError("Drop-off must be after pickup.")
      setDatesOpen(true)
      return
    }
    const selected = TABS.find((t) => t.label === tab) ?? TABS[2]
    const params = new URLSearchParams({
      type: selected.type,
      city: match ?? city,
    })
    if (selected.category) params.set("category", selected.category)
    if (pickup) params.set("pickup", pickup)
    if (dropoff) params.set("dropoff", dropoff)
    if (match) setCity(match)
    router.push(`/vehicles?${params.toString()}`)
  }

  const dateLabel =
    pickup || dropoff
      ? `${pickup ? formatShort(pickup) : "Pickup"} – ${dropoff ? formatShort(dropoff) : "Drop-off"}`
      : "Select pickup & drop dates"

  return (
    <section className="relative overflow-x-clip bg-slate-50 pb-14">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-0 size-[500px] rounded-full bg-brand/5 blur-3xl"
      />

      <div className="relative px-4 pt-12 text-center lg:pt-20">
        <p className="flex items-center justify-center gap-4 text-[12px] font-semibold uppercase tracking-[0.12em] text-brand sm:text-[15px]">
          <span className="h-0.5 w-8 bg-brand" aria-hidden />
          Explore. Ride. Belong.
          <span className="h-0.5 w-8 bg-brand" aria-hidden />
        </p>
        <h1 className="mt-6 text-[34px] font-extrabold leading-[1.15] tracking-tight text-ink sm:text-[48px] lg:text-[60px]">
          India&rsquo;s Next Gen
          <br />
          <span className="text-brand">Vehicle Rental</span> Platform
        </h1>
        <p className="mx-auto mt-5 max-w-[640px] text-[15px] leading-7 text-ink/70 sm:text-[18px]">
          Bikes, Scooters and Cars for every journey. Affordable. Flexible.
          Reliable.
        </p>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-[14px] text-ink/70 sm:text-[15px]">
          {STATS.map((s) => (
            <li key={s} className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-brand" aria-hidden />
              {s}
            </li>
          ))}
        </ul>
      </div>

      <PhotoMarquee />

      {/* negative margin makes the search bar overlap the photos */}
      <Container className="relative z-10 -mt-12 sm:-mt-20">
        <form
          onSubmit={handleSearch}
          className="grid items-end gap-4 rounded-2xl border border-line bg-white p-5 shadow-[0_24px_48px_-24px_rgba(15,23,42,0.3)] lg:grid-cols-[auto_minmax(0,1.2fr)_minmax(0,1.2fr)_auto] lg:p-7"
        >
          <div
            role="group"
            aria-label="Vehicle type"
            className="flex gap-2 lg:self-center lg:border-r lg:border-line lg:pr-6"
          >
            {TABS.map((t) => (
              <button
                key={t.label}
                type="button"
                aria-pressed={tab === t.label}
                onClick={() => setTab(t.label)}
                className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full border px-5 text-[14px] font-semibold transition ${
                  tab === t.label
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-white text-ink hover:border-brand/40"
                }`}
              >
                {t.label === "Cars" && <Car className="size-4" aria-hidden />}
                {t.label}
              </button>
            ))}
          </div>

          <label className="block min-w-0">
            <span className="mb-2 block text-[13px] font-semibold text-ink">
              Pickup Location
            </span>
            <span className={fieldClass}>
              <MapPin className="size-[18px] shrink-0 text-muted" aria-hidden />
              <input
                list="rypp-cities"
                value={place}
                onChange={(e) => {
                  setPlace(e.target.value)
                  setPlaceError("")
                }}
                placeholder={`Enter city (e.g., ${city})`}
                className="w-full min-w-0 bg-transparent focus:outline-none"
              />
              <datalist id="rypp-cities">
                {availableCities.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </span>
            {placeError && (
              <span
                role="alert"
                className="mt-1 block text-xs font-semibold text-brand"
              >
                {placeError}
              </span>
            )}
          </label>

          <div className="relative min-w-0" ref={datesRef}>
            <span className="mb-2 block text-[13px] font-semibold text-ink">
              Dates
            </span>
            <button
              type="button"
              onClick={() => setDatesOpen((v) => !v)}
              aria-expanded={datesOpen}
              className={fieldClass}
            >
              <Calendar
                className="size-[18px] shrink-0 text-muted"
                aria-hidden
              />
              <span className="truncate">{dateLabel}</span>
            </button>

            {datesOpen && (
              <div className="absolute left-0 top-full z-30 mt-2 w-72 space-y-3 rounded-xl border border-line bg-white p-4 shadow-2xl">
                <label className="block text-[13px] font-semibold">
                  Pickup
                  <input
                    type="datetime-local"
                    value={pickup}
                    onFocus={(e) => (e.currentTarget.min = localNow())}
                    onChange={(e) => {
                      setPickup(e.target.value)
                      setDateError("")
                    }}
                    className={dateInputClass}
                  />
                </label>
                <label className="block text-[13px] font-semibold">
                  Drop-off
                  <input
                    type="datetime-local"
                    value={dropoff}
                    onFocus={(e) =>
                      (e.currentTarget.min = pickup || localNow())
                    }
                    onChange={(e) => {
                      setDropoff(e.target.value)
                      setDateError("")
                    }}
                    className={dateInputClass}
                  />
                </label>
                {dateError && (
                  <p role="alert" className="text-xs font-semibold text-brand">
                    {dateError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setDatesOpen(false)}
                  className="h-9 w-full rounded-lg bg-ink text-xs font-semibold text-white"
                >
                  Done
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex h-12 items-center justify-center gap-3 whitespace-nowrap rounded-lg bg-brand px-8 text-[14px] font-semibold text-white transition hover:bg-brand-dark"
          >
            Search Rides <ArrowRight className="size-4" aria-hidden />
          </button>
        </form>
      </Container>
    </section>
  )
}

// "use client"

// import Image from "next/image"
// import { useRouter } from "next/navigation"
// import { useEffect, useRef, useState, type FormEvent } from "react"
// import { ArrowRight, Calendar, Car, ChevronDown, MapPin } from "lucide-react"
// import { useLocation } from "../_context/LocationContext"
// import { Container } from "./ui"

// // Add your real pickup areas here. Cities without an entry show just the city name.
// const HUBS: Record<string, string[]> = {
//   Bengaluru: ["Indiranagar"],
// }

// // Files live in public/images/hero/
// const PHOTOS = [
//   { src: "/images/hero/hero-1.jpg", alt: "Motorbike on a mountain road" },
//   { src: "/images/hero/hero-2.jpg", alt: "Friends loading luggage into a car" },
//   {
//     src: "/images/hero/hero-3.jpg",
//     alt: "Family beside a car on a coast road",
//   },
//   { src: "/images/hero/hero-4.jpg", alt: "Rider on a scooter in the city" },
//   {
//     src: "/images/hero/hero-5.jpg",
//     alt: "Camping with a car in the mountains",
//   },
// ]

// // Show only numbers that are true for your business
// const STATS = ["1K+ Happy Riders", "500+ Vehicles", "4.8★ Average Rating"]

// const TILTS = ["-rotate-6", "-rotate-3", "rotate-2", "-rotate-3", "rotate-6"]

// const TYPES = [
//   { id: "bike", label: "Bikes" },
//   { id: "scooter", label: "Scooters" },
//   { id: "car", label: "Cars" },
// ]

// const boxClass =
//   "flex h-12 w-full min-w-0 items-center gap-2.5 rounded-lg border border-line bg-white px-3.5 text-left text-sm text-ink focus-within:border-brand"

// const inputClass =
//   "mt-1 h-11 w-full rounded-lg border border-line px-3 text-[13px] focus:border-brand focus:outline-none"

// function localNow() {
//   const d = new Date()
//   d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
//   return d.toISOString().slice(0, 16)
// }

// function formatShort(value: string) {
//   return new Date(value).toLocaleString("en-IN", {
//     day: "numeric",
//     month: "short",
//     hour: "numeric",
//     minute: "2-digit",
//   })
// }

// function PhotoMarquee() {
//   // One half is the photos twice (fills wide screens). Two halves make the loop seamless.
//   const half = [...PHOTOS, ...PHOTOS]

//   return (
//     <div className="overflow-hidden pb-6 pt-8">
//       <style>{`
//         @keyframes hero-slide { to { transform: translateX(-50%); } }
//         .hero-track { animation: hero-slide 60s linear infinite; }
//         .hero-track:hover { animation-play-state: paused; }
//         @media (prefers-reduced-motion: reduce) { .hero-track { animation: none; } }
//       `}</style>
//       <div className="hero-track flex w-max">
//         {[...half, ...half].map((p, i) => (
//           <div
//             key={i}
//             className="shrink-0 px-2"
//             aria-hidden={i >= PHOTOS.length}
//           >
//             <div
//               className={`relative aspect-[4/5] w-[210px] rounded-2xl border-[6px] border-white bg-white shadow-xl sm:w-[260px] lg:w-[320px] ${TILTS[i % TILTS.length]}`}
//             >
//               <Image
//                 src={p.src}
//                 alt={p.alt}
//                 fill
//                 loading="eager"
//                 sizes="(min-width: 1024px) 320px, 260px"
//                 className="rounded-xl object-cover"
//               />
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   )
// }

// export function Hero() {
//   const router = useRouter()
//   const { city, setCity, availableCities } = useLocation()
//   const [type, setType] = useState("car")
//   const [area, setArea] = useState("")
//   const [pickup, setPickup] = useState("")
//   const [dropoff, setDropoff] = useState("")
//   const [datesOpen, setDatesOpen] = useState(false)
//   const [error, setError] = useState("")
//   const datesRef = useRef<HTMLDivElement>(null)

//   useEffect(() => {
//     function onDown(e: MouseEvent) {
//       if (!datesRef.current?.contains(e.target as Node)) setDatesOpen(false)
//     }
//     function onKey(e: KeyboardEvent) {
//       if (e.key === "Escape") setDatesOpen(false)
//     }
//     document.addEventListener("mousedown", onDown)
//     document.addEventListener("keydown", onKey)
//     return () => {
//       document.removeEventListener("mousedown", onDown)
//       document.removeEventListener("keydown", onKey)
//     }
//   }, [])

//   const cities = availableCities.includes(city)
//     ? availableCities
//     : [city, ...availableCities]
//   const locations = cities.flatMap((c) =>
//     (HUBS[c] ?? [""]).map((a) => ({
//       city: c,
//       area: a,
//       label: a ? `${a}, ${c}` : c,
//     })),
//   )
//   const selected =
//     locations.find((l) => l.city === city && l.area === area) ??
//     locations.find((l) => l.city === city)

//   const dateLabel =
//     pickup || dropoff
//       ? `${pickup ? formatShort(pickup) : "Pickup"} – ${dropoff ? formatShort(dropoff) : "Drop-off"}`
//       : "Select pickup & drop dates"

//   function handleSearch(e: FormEvent<HTMLFormElement>) {
//     e.preventDefault()
//     if (pickup && dropoff && dropoff <= pickup) {
//       setError("Drop-off must be after pickup.")
//       setDatesOpen(true)
//       return
//     }
//     const params = new URLSearchParams({ type, city })
//     if (selected?.area) params.set("area", selected.area)
//     if (pickup) params.set("pickup", pickup)
//     if (dropoff) params.set("dropoff", dropoff)
//     router.push(`/vehicles?${params.toString()}`)
//   }

//   return (
//     <section className="relative overflow-x-clip bg-slate-50 pb-12">
//       <Container className="pt-12 text-center lg:pt-16">
//         <p className="flex items-center justify-center gap-4 text-sm font-semibold uppercase tracking-[0.14em] text-brand">
//           <span className="h-0.5 w-7 bg-brand" aria-hidden />
//           Explore. Ride. Belong.
//           <span className="h-0.5 w-7 bg-brand" aria-hidden />
//         </p>
//         <h1 className="mt-6 text-4xl font-extrabold leading-[1.12] tracking-tight text-ink sm:text-5xl lg:text-[56px]">
//           India&rsquo;s Next Gen
//           <br />
//           <span className="text-brand">Vehicle Rental</span> Platform
//         </h1>
//         <p className="mt-6 text-base text-ink/75 sm:text-lg">
//           Bikes, Scooters and Cars for every journey. Affordable. Flexible.
//           Reliable.
//         </p>
//         <ul className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-ink/75">
//           {STATS.map((s, i) => (
//             <li key={s} className="relative">
//               {i > 0 && (
//                 <span
//                   aria-hidden
//                   className="absolute -left-[18px] top-2 size-1.5 rounded-full bg-brand"
//                 />
//               )}
//               {s}
//             </li>
//           ))}
//         </ul>
//       </Container>

//       <PhotoMarquee />

//       <Container className="relative z-10 -mt-6 lg:-mt-20">
//         <form
//           onSubmit={handleSearch}
//           className="mx-auto grid max-w-5xl items-end gap-4 rounded-2xl border border-line bg-white p-5 shadow-2xl lg:grid-cols-[auto_1.3fr_1.2fr_auto] lg:p-6"
//         >
//           <div
//             role="group"
//             aria-label="Vehicle type"
//             className="flex gap-2 lg:border-r lg:border-line lg:pr-5"
//           >
//             {TYPES.map((t) => (
//               <button
//                 key={t.id}
//                 type="button"
//                 onClick={() => setType(t.id)}
//                 aria-pressed={type === t.id}
//                 className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
//                   type === t.id
//                     ? "border-brand bg-brand text-white"
//                     : "border-line text-ink hover:border-brand/40"
//                 }`}
//               >
//                 {t.id === "car" && <Car className="size-4" aria-hidden />}
//                 {t.label}
//               </button>
//             ))}
//           </div>

//           <label className="block min-w-0">
//             <span className="mb-2 block text-[13px] font-semibold text-ink">
//               Pickup Location
//             </span>
//             <span className={boxClass}>
//               <MapPin className="size-[18px] shrink-0 text-muted" aria-hidden />
//               <select
//                 value={selected?.label ?? city}
//                 onChange={(e) => {
//                   const next = locations.find((l) => l.label === e.target.value)
//                   if (!next) return
//                   setArea(next.area)
//                   setCity(next.city)
//                 }}
//                 className="h-full w-full min-w-0 cursor-pointer appearance-none bg-transparent focus:outline-none"
//               >
//                 {locations.map((l) => (
//                   <option key={l.label}>{l.label}</option>
//                 ))}
//               </select>
//               <ChevronDown
//                 className="pointer-events-none size-4 shrink-0 text-muted"
//                 aria-hidden
//               />
//             </span>
//           </label>

//           <div className="relative min-w-0" ref={datesRef}>
//             <span className="mb-2 block text-[13px] font-semibold text-ink">
//               Dates
//             </span>
//             <button
//               type="button"
//               onClick={() => setDatesOpen((v) => !v)}
//               aria-expanded={datesOpen}
//               className={boxClass}
//             >
//               <Calendar
//                 className="size-[18px] shrink-0 text-muted"
//                 aria-hidden
//               />
//               <span className="truncate">{dateLabel}</span>
//             </button>

//             {datesOpen && (
//               <div className="absolute left-0 top-full z-30 mt-2 w-72 space-y-3 rounded-xl border border-line bg-white p-4 shadow-2xl">
//                 <label className="block text-[13px] font-semibold">
//                   Pickup
//                   <input
//                     type="datetime-local"
//                     value={pickup}
//                     onFocus={(e) => (e.currentTarget.min = localNow())}
//                     onChange={(e) => {
//                       setPickup(e.target.value)
//                       setError("")
//                     }}
//                     className={inputClass}
//                   />
//                 </label>
//                 <label className="block text-[13px] font-semibold">
//                   Drop-off
//                   <input
//                     type="datetime-local"
//                     value={dropoff}
//                     onFocus={(e) =>
//                       (e.currentTarget.min = pickup || localNow())
//                     }
//                     onChange={(e) => {
//                       setDropoff(e.target.value)
//                       setError("")
//                     }}
//                     className={inputClass}
//                   />
//                 </label>
//                 {error && (
//                   <p role="alert" className="text-xs font-semibold text-brand">
//                     {error}
//                   </p>
//                 )}
//                 <button
//                   type="button"
//                   onClick={() => setDatesOpen(false)}
//                   className="h-9 w-full rounded-lg bg-ink text-xs font-semibold text-white"
//                 >
//                   Done
//                 </button>
//               </div>
//             )}
//           </div>

//           <button
//             type="submit"
//             className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-brand px-6 text-sm font-semibold text-white shadow-lg transition hover:bg-brand-dark"
//           >
//             Search Rides <ArrowRight className="size-4" aria-hidden />
//           </button>
//         </form>
//       </Container>
//     </section>
//   )
// }
