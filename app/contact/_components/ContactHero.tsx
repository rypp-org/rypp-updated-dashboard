import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { Container } from "@/app/_components/ui";

export function ContactHero() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <Image
          src="/images/photos/red-mountains.jpg"
          alt="Scenic mountain highway"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-50"
        />
        {/* Dark vignette + subtle brand accent on edges */}
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/40" />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-16 top-0 h-full w-48 -skew-x-12 bg-gradient-to-b from-brand/50 via-brand/20 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 bottom-0 h-full w-48 -skew-x-12 bg-gradient-to-t from-brand/40 via-transparent to-transparent"
        />

        <Container className="relative z-10 py-10 sm:py-14 lg:py-16">
          <div className="max-w-2xl">
            <p className="-rotate-2 font-script text-2xl text-brand sm:text-3xl">
              Ride Your Way
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Contact Us
            </h1>
            <p className="mt-2 text-xs text-white/80 sm:text-sm">
              Manage inquiries, get instant booking help, or connect with our support &amp; partner teams.
            </p>
          </div>
        </Container>
      </section>

      {/* Breadcrumb strip */}
      <div className="border-b border-line bg-white py-3 text-xs">
        <Container>
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-medium text-muted">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-ink/80 transition hover:text-brand"
            >
              <Home className="size-3.5" aria-hidden />
              <span>Home</span>
            </Link>
            <ChevronRight className="size-3.5 text-muted/70" aria-hidden />
            <span className="font-semibold text-ink">Contact</span>
          </nav>
        </Container>
      </div>
    </>
  );
}
