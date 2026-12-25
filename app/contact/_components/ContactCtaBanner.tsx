import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function ContactCtaBanner() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-line bg-ink text-white shadow-lg">
      <Image
        src="/images/photos/cta.jpg"
        alt="Rider on open highway at sunset"
        fill
        sizes="100vw"
        className="object-cover object-[50%_30%] opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/75 to-ink/30" />

      <div className="relative z-10 flex flex-col items-start justify-between gap-5 px-6 py-7 sm:flex-row sm:items-center sm:px-8 sm:py-8">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Ready to Ride Again?
          </h2>
          <p className="mt-1 text-xs text-white/80 sm:text-sm">
            Explore more rides, plan your next trip, and keep moving with RYPP.
          </p>
        </div>
        <Link
          href="/vehicles"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand px-6 py-3 text-xs font-semibold text-white shadow-[0_8px_20px_-8px_rgba(228,32,44,0.8)] transition hover:bg-brand-dark sm:text-sm"
        >
          Explore Vehicles <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
