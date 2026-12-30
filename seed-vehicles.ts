// Usage (from the project root):
//   npx tsx seed-vehicles.ts          preview only, uploads nothing
//   npx tsx seed-vehicles.ts --one    upload the first pending vehicle
//   npx tsx seed-vehicles.ts --all    upload all pending vehicles
// --one and --all need the vendor's access token in the RYPP_TOKEN variable.
// NOTE: registration numbers, colours, years, locations and hourly prices are
// DUMMY values. Engine and mileage are approximate. Replace before going live.

import { existsSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
// Change this path if your file is elsewhere (e.g. ./src/app/_lib/vehiclesData)
import { ALL_VEHICLES, type Vehicle } from "./app/_lib/vehiclesData"

const API = "https://api.rypp.in"
const DONE_FILE = "seeded.json" // remembers uploads, so re-running makes no duplicates
const LOCATIONS = ["Haridwar, Uttarakhand", "Rishikesh, Uttarakhand"]

// id: [model, vehicle_type, seats, color, year, engine, mileage]
type Spec = [string, string, number, string, number, string, string]
const SPECS: Record<string, Spec> = {
  "re-himalayan": ["Himalayan", "Bike", 2, "White", 2022, "411cc", "32 km/l"],
  "ktm-duke-250": ["Duke 250", "Bike", 2, "Orange", 2023, "249cc", "32 km/l"],
  "honda-activa-6g": [
    "Activa 6G",
    "Scooter",
    2,
    "Grey",
    2023,
    "110cc",
    "50 km/l",
  ],
  "tvs-apache-160": [
    "Apache RTR 160",
    "Bike",
    2,
    "Red",
    2022,
    "160cc",
    "45 km/l",
  ],
  "yamaha-r15-v4": ["R15 V4", "Bike", 2, "Blue", 2023, "155cc", "45 km/l"],
  "maruti-swift": ["Swift", "Hatchback", 5, "White", 2022, "1197cc", "22 km/l"],
  "hyundai-creta": [
    "Creta",
    "SUV",
    5,
    "Black",
    2023,
    "1493cc Diesel",
    "18 km/l",
  ],
  "toyota-innova-crysta": [
    "Innova Crysta",
    "MUV",
    7,
    "Silver",
    2022,
    "2393cc Diesel",
    "14 km/l",
  ],
  "mahindra-thar": ["Thar", "SUV", 4, "Red", 2023, "2184cc Diesel", "15 km/l"],
  "re-classic-350": [
    "Classic 350",
    "Bike",
    2,
    "Green",
    2023,
    "349cc",
    "35 km/l",
  ],
  "tvs-jupiter-125": [
    "Jupiter 125",
    "Scooter",
    2,
    "Blue",
    2023,
    "125cc",
    "50 km/l",
  ],
  "honda-dio-125": ["Dio 125", "Scooter", 2, "Red", 2023, "124cc", "48 km/l"],
  "ather-450x": [
    "450X",
    "Scooter",
    2,
    "White",
    2023,
    "Electric Motor",
    "110 km per charge",
  ],
  "ola-s1-pro": [
    "S1 Pro",
    "Scooter",
    2,
    "Black",
    2023,
    "Electric Motor",
    "140 km per charge",
  ],
  "tvs-iqube": [
    "iQube",
    "Scooter",
    2,
    "Grey",
    2023,
    "Electric Motor",
    "100 km per charge",
  ],
  "yamaha-mt15": ["MT-15 V2", "Bike", 2, "Black", 2023, "155cc", "48 km/l"],
  "ktm-rc-390": ["RC 390", "Bike", 2, "Orange", 2022, "373cc", "26 km/l"],
  "re-hunter-350": ["Hunter 350", "Bike", 2, "Grey", 2023, "349cc", "36 km/l"],
  "mahindra-xuv700": [
    "XUV700",
    "SUV",
    7,
    "White",
    2023,
    "2184cc Diesel",
    "14 km/l",
  ],
  "honda-city": [
    "City i-VTEC",
    "Sedan",
    5,
    "Silver",
    2022,
    "1498cc",
    "17 km/l",
  ],
  "hyundai-venue": ["Venue", "SUV", 5, "Blue", 2022, "1197cc", "17 km/l"],
  "maruti-baleno": [
    "Baleno",
    "Hatchback",
    5,
    "Grey",
    2022,
    "1197cc",
    "22 km/l",
  ],
  "toyota-fortuner": [
    "Fortuner 4x4",
    "SUV",
    7,
    "White",
    2023,
    "2755cc Diesel",
    "12 km/l",
  ],
  "honda-elevate": ["Elevate", "SUV", 5, "Red", 2023, "1498cc", "15 km/l"],
  "hero-splendor-plus": [
    "Splendor Plus",
    "Bike",
    2,
    "Black",
    2023,
    "97cc",
    "65 km/l",
  ],
  "hero-xpulse-200": [
    "XPulse 200 4V",
    "Bike",
    2,
    "White",
    2023,
    "200cc",
    "40 km/l",
  ],
  "bajaj-pulsar-ns200": [
    "Pulsar NS200",
    "Bike",
    2,
    "Blue",
    2023,
    "199cc",
    "35 km/l",
  ],
  "bajaj-dominar-400": [
    "Dominar 400",
    "Bike",
    2,
    "Green",
    2022,
    "373cc",
    "27 km/l",
  ],
  "honda-shine-125": [
    "Shine 125",
    "Bike",
    2,
    "Black",
    2023,
    "124cc",
    "55 km/l",
  ],
  "suzuki-access-125": [
    "Access 125",
    "Scooter",
    2,
    "White",
    2023,
    "124cc",
    "47 km/l",
  ],
  "tvs-ntorq-125": [
    "Ntorq 125",
    "Scooter",
    2,
    "Yellow",
    2023,
    "125cc",
    "45 km/l",
  ],
  "maruti-dzire": ["Dzire", "Sedan", 5, "White", 2022, "1197cc", "22 km/l"],
  "maruti-ertiga": ["Ertiga", "MUV", 7, "Silver", 2022, "1462cc", "20 km/l"],
  "tata-nexon": ["Nexon", "SUV", 5, "Blue", 2023, "1199cc Turbo", "17 km/l"],
  "kia-seltos": ["Seltos", "SUV", 5, "Black", 2023, "1493cc Diesel", "18 km/l"],
}

const FEATURES = {
  bike: ["Disc Brake", "Electric Start", "Helmet Included"],
  scooter: ["Under Seat Storage", "Electric Start", "Helmet Included"],
  car: ["Air Conditioning", "Power Steering", "Airbags", "Music System"],
}

function toPayload(v: Vehicle) {
  const spec = SPECS[v.id]
  if (!spec) throw new Error(`Add ${v.id} to SPECS`)
  const [model, type, seats, color, year, engine, mileage] = spec
  const n = ALL_VEHICLES.findIndex((x) => x.id === v.id)
  const location = LOCATIONS[n % LOCATIONS.length]
  return {
    vehicle_name: v.name,
    brand: v.brand,
    model,
    vehicle_type: type,
    fuel_type: v.fuelType,
    transmission: v.transmission,
    seating_capacity: seats,
    registration_number: `UK08XX${String(n + 1).padStart(4, "0")}`,
    color,
    year,
    engine,
    mileage,
    price_per_hour: Math.round(v.pricePerDay / 12),
    price_per_day: v.pricePerDay,
    location,
    description: `Rent the ${v.name} in ${location}. A ${v.transmission.toLowerCase()} ${v.fuelType.toLowerCase()} ${v.category} for city travel and weekend trips.`,
    features: FEATURES[v.category],
  }
}

async function call(route: string, init: RequestInit) {
  const res = await fetch(`${API}${route}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.RYPP_TOKEN}`,
      ...init.headers,
    },
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${res.status} ${route}: ${text}`)
  return JSON.parse(text)
}

async function main() {
  const one = process.argv.includes("--one")
  const all = process.argv.includes("--all")

  if (!one && !all) {
    console.log(toPayload(ALL_VEHICLES[0]))
    ALL_VEHICLES.forEach(toPayload) // checks every vehicle has details
    const missing = ALL_VEHICLES.filter(
      (v) => !existsSync(path.join("public", v.image)),
    )
    console.log(`Total: ${ALL_VEHICLES.length}`)
    console.log(
      "Missing photos:",
      missing.map((v) => v.image),
    )
    return
  }

  if (!process.env.RYPP_TOKEN) throw new Error("Set RYPP_TOKEN first")

  const done: Record<string, { apiId: number; image: boolean }> = existsSync(
    DONE_FILE,
  )
    ? JSON.parse(readFileSync(DONE_FILE, "utf8"))
    : {}
  const save = () => writeFileSync(DONE_FILE, JSON.stringify(done, null, 2))
  const pending = ALL_VEHICLES.filter((v) => !done[v.id]?.image)

  for (const v of pending.slice(0, one ? 1 : pending.length)) {
    if (!done[v.id]) {
      const created = await call("/api/v1/vehicles/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPayload(v)),
      })
      if (!created.id) throw new Error(`No id in: ${JSON.stringify(created)}`)
      done[v.id] = { apiId: created.id, image: false }
      save()
    }

    const file = path.join("public", v.image)
    if (!existsSync(file)) {
      console.warn(`${v.name}: created, but photo is missing (${file})`)
      continue
    }
    const form = new FormData()
    form.append(
      "images",
      new Blob([readFileSync(file)], { type: "image/jpeg" }),
      path.basename(file),
    )
    await call(`/api/v1/vehicles/${done[v.id].apiId}/images`, {
      method: "POST",
      body: form,
    })
    done[v.id].image = true
    save()
    console.log(`Uploaded: ${v.name}`)
  }
}

main().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
