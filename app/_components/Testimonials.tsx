"use client"

import Image from "next/image"
import { useState } from "react"
import { BadgeCheck, ChevronLeft, ChevronRight, Star } from "lucide-react"
import { testimonials } from "../_lib/data"

export function Testimonials() {
  const [i, setI] = useState(0)
  const t = testimonials[i]
  const go = (d: number) =>
    setI((v) => (v + d + testimonials.length) % testimonials.length)

  return (
    <div className="relative overflow-hidden bg-slate-50 text-ink">
      <div className="mx-auto flex h-full max-w-[664px] flex-col justify-center px-5 py-8 sm:px-8 md:ml-auto md:mr-0 md:pl-8 lg:py-10 lg:pl-[max(2rem,calc((100vw-1328px)/2+2rem))] lg:pr-10">
        <h2 className="text-[22px] font-bold tracking-tight sm:text-[26px]">
          What Our Riders Say
        </h2>
        <p className="mt-1 text-[13px] text-muted">
          Real people. Real journeys. Real freedom.
        </p>

        <figure
          className="mt-5 rounded-xl border border-line bg-white p-5 shadow-[0_12px_32px_-16px_rgba(15,23,41,0.25)]"
          aria-live="polite"
        >
          <div className="flex gap-1" aria-label="5 out of 5 stars">
            {[0, 1, 2, 3, 4].map((n) => (
              <Star
                key={n}
                className="size-4 fill-amber-400 text-amber-400"
                aria-hidden
              />
            ))}
          </div>
          <blockquote className="mt-3 min-h-[60px] text-[13px] leading-relaxed">
            &ldquo;{t.quote}&rdquo;
          </blockquote>
          <figcaption className="mt-4 flex items-center gap-3">
            <Image
              src={t.avatar}
              alt=""
              width={44}
              height={44}
              unoptimized
              className="size-11 rounded-full object-cover"
            />
            <span className="text-[12px] leading-snug">
              <span className="block text-[13px] font-bold">{t.name}</span>
              <span className="block text-muted">{t.role}</span>
              <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-teal-700">
                <BadgeCheck
                  className="size-3.5 fill-teal-600 text-white"
                  aria-hidden
                />{" "}
                Verified Ride
              </span>
            </span>
          </figcaption>
        </figure>

        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous testimonial"
            className="grid size-7 place-items-center rounded-full border border-line bg-white text-ink transition hover:border-brand hover:text-brand"
          >
            <ChevronLeft className="size-4" />
          </button>
          <div
            className="flex gap-2"
            role="group"
            aria-label="Choose testimonial"
          >
            {testimonials.map((x, idx) => (
              <button
                key={x.name}
                type="button"
                onClick={() => setI(idx)}
                aria-label={`Show testimonial ${idx + 1}`}
                aria-current={idx === i}
                className={`size-1.5 rounded-full transition ${idx === i ? "bg-brand" : "bg-slate-300 hover:bg-slate-400"}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next testimonial"
            className="grid size-7 place-items-center rounded-full border border-line bg-white text-ink transition hover:border-brand hover:text-brand"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
