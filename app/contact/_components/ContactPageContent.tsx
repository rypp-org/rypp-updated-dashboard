"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Headphones,
  HelpCircle,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldAlert,
  ShieldCheck,
  Handshake,
} from "lucide-react";
import { Container } from "@/app/_components/ui";
import { useAuth } from "@/app/_context/AuthContext";
import { useLocation } from "@/app/_context/LocationContext";
import { FAQ_LIST } from "@/app/_lib/vehiclesData";
import { ContactHero } from "./ContactHero";
import { ContactCtaBanner } from "./ContactCtaBanner";

type TopicId = "general" | "booking" | "roadside" | "partner" | "hubs" | "faqs";

interface SidebarItem {
  id: TopicId;
  label: string;
  inquiryTopic: string;
  icon: typeof MessageSquare;
  targetSection?: string;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { id: "general", label: "General Inquiry", inquiryTopic: "General Inquiry", icon: MessageSquare, targetSection: "contact-form" },
  { id: "booking", label: "Booking Support", inquiryTopic: "Booking & Payment Help", icon: CalendarCheck, targetSection: "contact-form" },
  { id: "roadside", label: "24/7 Roadside Help", inquiryTopic: "Roadside Assistance", icon: ShieldAlert, targetSection: "contact-form" },
  { id: "partner", label: "Partner With Us", inquiryTopic: "Fleet Partnership", icon: Handshake, targetSection: "contact-form" },
  { id: "hubs", label: "Pickup Hubs", inquiryTopic: "General Inquiry", icon: MapPin, targetSection: "pickup-hubs" },
  { id: "faqs", label: "FAQs", inquiryTopic: "General Inquiry", icon: HelpCircle, targetSection: "contact-faqs" },
];

const INQUIRY_TOPICS = [
  "General Inquiry",
  "Booking & Payment Help",
  "Roadside Assistance",
  "Cancellation & Refund",
  "Fleet Partnership",
  "Corporate Rentals",
];

const SUPPORT_HIGHLIGHTS = [
  "24/7 Phone Desk",
  "Instant Booking Help",
  "Verified Hubs",
  "Roadside Assistance",
  "Partner Onboarding",
];

const HUB_LOCATIONS = [
  {
    city: "Bengaluru (HQ)",
    address: "Indiranagar 100ft Rd & Koramangala 4th Block",
    hours: "Open 7:00 AM – 10:00 PM",
  },
  {
    city: "Goa",
    address: "Calangute Beach Rd & Panaji Bus Stand Hub",
    hours: "Open 7:00 AM – 10:00 PM",
  },
  {
    city: "Rishikesh",
    address: "Tapovan Laxman Jhula Rd, Uttarakhand",
    hours: "Open 6:30 AM – 9:30 PM",
  },
  {
    city: "Manali",
    address: "Mall Road & Aleo Pickup Point, Himachal",
    hours: "Open 7:00 AM – 9:00 PM",
  },
];

const QUICK_HELP_LINKS = [
  { title: "Browse Fleet", desc: "Explore bikes, scooters & cars", href: "/vehicles", icon: CalendarCheck },
  { title: "Cancellation Policy", desc: "Free cancellation up to 24 hours", href: "#contact-faqs", icon: ShieldCheck },
  { title: "About RYPP", desc: "Our story, mission & verified partners", href: "/about", icon: BadgeCheck },
  { title: "24/7 Roadside Help", desc: "Call +91 98765 43210 anytime", href: "tel:+919876543210", icon: Headphones },
];

const inputClass = (invalid?: boolean) =>
  `w-full rounded-xl border bg-white px-3.5 py-2.5 text-[13px] text-ink placeholder:text-muted/70 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 sm:text-sm ${
    invalid ? "border-brand" : "border-line"
  }`;

export function ContactPageContent() {
  const { user } = useAuth();
  const { city: detectedCity } = useLocation();

  const [activeNav, setActiveNav] = useState<TopicId>("general");
  const [topic, setTopic] = useState<string>("General Inquiry");
  const [nameInput, setNameInput] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const [cityInput, setCityInput] = useState<string | null>(null);
  const [bookingRef, setBookingRef] = useState("");
  const [message, setMessage] = useState("");

  const [showErrors, setShowErrors] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const name = nameInput ?? user?.name ?? "";
  const email = emailInput ?? user?.email ?? "";
  const phone = phoneInput ?? (user?.phone ? user.phone.replace(/\D/g, "").slice(-10) : "");
  const city = cityInput ?? detectedCity ?? "Bengaluru";

  const errors: Record<string, string> = {};
  if (!name.trim()) errors.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "Please enter a valid email address.";
  if (!/^[6-9]\d{9}$/.test(phone.trim())) errors.phone = "Enter a valid 10-digit Indian mobile number.";
  if (message.trim().length < 10) errors.message = "Please enter at least 10 characters describing how we can help.";

  const err = (field: string) => (showErrors ? errors[field] : undefined);

  function handleSidebarClick(item: SidebarItem) {
    setActiveNav(item.id);
    if (item.inquiryTopic) {
      setTopic(item.inquiryTopic);
    }
    if (item.targetSection) {
      document.getElementById(item.targetSection)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (Object.keys(errors).length > 0) {
      setShowErrors(true);
      return;
    }
    const ticketCode = `RYPP-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedRef(ticketCode);
    setShowErrors(false);
  }

  function resetForm() {
    setSubmittedRef(null);
    setMessage("");
    setBookingRef("");
    setShowErrors(false);
  }

  const mailtoHref = `mailto:hello@rypp.in?subject=${encodeURIComponent(
    `[${topic}]${bookingRef ? ` (${bookingRef})` : ""} Support Request from ${name || "Rider"}`
  )}&body=${encodeURIComponent(
    `Name: ${name}\nPhone: +91 ${phone}\nCity: ${city}\nBooking Ref: ${bookingRef || "N/A"}\n\nMessage:\n${message}`
  )}`;

  return (
    <div className="pb-14">
      <ContactHero />

      <Container className="pt-6 sm:pt-8">
        <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[276px_minmax(0,1fr)]">
          {/* ================= LEFT SIDEBAR ================= */}
          <aside className="space-y-5 lg:sticky lg:top-28">
            <nav
              aria-label="Contact sections"
              className="rounded-2xl border border-line bg-white p-3 shadow-[0_8px_24px_-20px_rgba(11,17,25,0.35)]"
            >
              <ul className="space-y-1">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSidebarClick(item)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[13px] font-semibold transition ${
                          active
                            ? "bg-brand text-white shadow-[0_6px_16px_-6px_rgba(228,32,44,0.65)]"
                            : "text-ink/80 hover:bg-blush/60 hover:text-brand"
                        }`}
                      >
                        <Icon className={`size-4 shrink-0 ${active ? "text-white" : "text-brand"}`} aria-hidden />
                        <span className="truncate">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Download RYPP App Card (matches mockup left sidebar promo) */}
            <div className="overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-white via-blush/40 to-blush p-5 shadow-[0_8px_24px_-20px_rgba(11,17,25,0.35)]">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold leading-tight text-ink">
                    Download
                    <br />
                    RYPP App
                  </h3>
                  <p className="mt-1.5 text-[11px] leading-snug text-muted">
                    Book rides on the go, anytime, anywhere.
                  </p>
                </div>
                <div
                  aria-hidden
                  className="relative flex h-24 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border-[3px] border-ink bg-white p-1.5 shadow-md"
                >
                  <span className="absolute top-1 h-1 w-5 rounded-full bg-ink/80" />
                  <Image
                    src="/images/logo.png"
                    alt=""
                    width={100}
                    height={75}
                    className="h-auto w-9 object-contain"
                  />
                </div>
              </div>
              <Link
                href="/#why-rypp"
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-dark"
              >
                Download App <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </aside>

          {/* ================= MAIN CONTENT COLUMN ================= */}
          <div className="min-w-0 space-y-5">
            {/* 1. Hero Support Profile Card (Split light blush + dark-red priority banner) */}
            <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_24px_-20px_rgba(11,17,25,0.35)]">
              <div className="grid md:grid-cols-[1.2fr_1fr]">
                {/* Left light panel */}
                <div className="flex flex-col justify-center gap-4 bg-gradient-to-r from-white via-blush/35 to-blush/60 p-5 sm:flex-row sm:items-center sm:p-6">
                  <div className="relative grid size-16 shrink-0 place-items-center rounded-full border-2 border-white bg-brand/10 text-brand shadow-md sm:size-20">
                    <Headphones className="size-8 sm:size-9" aria-hidden />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h2 className="text-lg font-extrabold text-ink sm:text-xl">
                        RYPP Rider Support
                      </h2>
                      <BadgeCheck className="size-5 shrink-0 fill-sky-500 text-white" aria-label="Verified support" />
                    </div>
                    <p className="flex items-center gap-1.5 text-xs text-muted">
                      <Mail className="size-3.5 text-ink/70" aria-hidden />
                      <a href="mailto:hello@rypp.in" className="hover:text-brand hover:underline">
                        hello@rypp.in
                      </a>
                    </p>
                    <p className="flex items-center gap-1.5 text-xs text-muted">
                      <Phone className="size-3.5 text-ink/70" aria-hidden />
                      <a href="tel:+919876543210" className="hover:text-brand hover:underline">
                        +91 98765 43210
                      </a>
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                      <ShieldCheck className="size-3 text-amber-600" aria-hidden />
                      24/7 Verified Helpdesk
                    </span>
                  </div>
                </div>

                {/* Right dark-red gradient panel */}
                <div className="relative flex flex-col justify-between gap-4 bg-gradient-to-br from-ink via-[#2f080d] to-brand-dark p-5 text-white sm:flex-row sm:items-center sm:p-6">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-300">
                      <ShieldAlert className="size-4" aria-hidden />
                      <span>Priority Assistance</span>
                    </div>
                    <p className="text-xs leading-relaxed text-white/80">
                      Need urgent trip or roadside help? Reach our live desk anytime.
                    </p>
                  </div>
                  <a
                    href="tel:+919876543210"
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white hover:text-ink"
                  >
                    Call Now <ArrowRight className="size-3.5" aria-hidden />
                  </a>
                </div>
              </div>
            </section>

            {/* 2. Support Readiness Strip (mirrors Profile Completion bar card) */}
            <section className="rounded-2xl border border-line bg-white p-4 shadow-[0_8px_24px_-20px_rgba(11,17,25,0.35)] sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-4 w-1 rounded-full bg-brand" aria-hidden />
                  <h2 className="text-sm font-bold text-ink">Support Availability</h2>
                </div>
                <span className="text-xs font-extrabold text-brand">24/7 Active</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-line">
                <div className="h-full w-full rounded-full bg-gradient-to-r from-brand to-red-400" />
              </div>
              <ul className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium text-ink/80">
                {SUPPORT_HIGHLIGHTS.map((item) => (
                  <li key={item} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="size-3.5 shrink-0 fill-emerald-500 text-white" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 3. Four Contact Info Metric Cards (mirrors Total Rides / Distance / Points / Saved) */}
            <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              <a
                href="tel:+919876543210"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-gradient-to-br from-white to-blush/40 p-4 shadow-2xs transition hover:border-brand/40 hover:shadow-md"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-brand shadow-xs">
                    <Phone className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted">Call Desk</p>
                    <p className="truncate text-xs font-extrabold text-ink sm:text-sm">+91 98765 43210</p>
                  </div>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
              </a>

              <a
                href="mailto:hello@rypp.in"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-gradient-to-br from-white to-red-50/50 p-4 shadow-2xs transition hover:border-brand/40 hover:shadow-md"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-brand shadow-xs">
                    <Mail className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted">Email Support</p>
                    <p className="truncate text-xs font-extrabold text-ink sm:text-sm">hello@rypp.in</p>
                  </div>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
              </a>

              <a
                href="#pickup-hubs"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-gradient-to-br from-white to-amber-50/60 p-4 shadow-2xs transition hover:border-brand/40 hover:shadow-md"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-amber-600 shadow-xs">
                    <MapPin className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted">Headquarters</p>
                    <p className="truncate text-xs font-extrabold text-ink sm:text-sm">Bengaluru, IN</p>
                  </div>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
              </a>

              <a
                href="#contact-form"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-gradient-to-br from-white to-emerald-50/60 p-4 shadow-2xs transition hover:border-brand/40 hover:shadow-md"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-emerald-600 shadow-xs">
                    <Clock className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted">Avg. Reply</p>
                    <p className="truncate text-xs font-extrabold text-ink sm:text-sm">&lt; 15 Mins</p>
                  </div>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
              </a>
            </section>

            {/* 4. Send a Message Form Card */}
            <section
              id="contact-form"
              className="rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_-20px_rgba(11,17,25,0.35)] sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-blush text-brand">
                    <MessageSquare className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-ink sm:text-lg">Send Us a Message</h2>
                    <p className="text-xs text-muted">
                      Have a question about a ride, payment, or partnering with RYPP? Write to us below.
                    </p>
                  </div>
                </div>
              </div>

              {submittedRef ? (
                <div className="py-8 text-center">
                  <div className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="size-8" aria-hidden />
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold text-ink sm:text-xl">
                    Message Ready &amp; Logged
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-muted sm:text-sm">
                    Thank you, <span className="font-semibold text-ink">{name}</span>. Your reference ID is{" "}
                    <span className="font-mono font-bold text-brand">{submittedRef}</span>. For immediate assistance,
                    you can also send this directly via your email client or call{" "}
                    <a href="tel:+919876543210" className="font-semibold text-brand hover:underline">
                      +91 98765 43210
                    </a>
                    .
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-dark sm:text-sm"
                    >
                      <Mail className="size-4" aria-hidden /> Send via Email App
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-xs font-semibold text-ink transition hover:bg-gray-50 sm:text-sm"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-topic" className="mb-1.5 block text-xs font-semibold text-ink">
                        Inquiry Topic
                      </label>
                      <select
                        id="contact-topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className={inputClass()}
                      >
                        {INQUIRY_TOPICS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="contact-booking" className="mb-1.5 block text-xs font-semibold text-ink">
                        Booking Reference <span className="font-normal text-muted">(Optional)</span>
                      </label>
                      <input
                        id="contact-booking"
                        type="text"
                        value={bookingRef}
                        onChange={(e) => setBookingRef(e.target.value)}
                        placeholder="e.g. RYPP-1024"
                        className={inputClass()}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold text-ink">
                        Full Name <span className="text-brand">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="Your full name"
                        className={inputClass(Boolean(err("name")))}
                      />
                      {err("name") && <p className="mt-1 text-[11px] font-medium text-brand">{err("name")}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold text-ink">
                        Email Address <span className="text-brand">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="you@example.com"
                        className={inputClass(Boolean(err("email")))}
                      />
                      {err("email") && <p className="mt-1 text-[11px] font-medium text-brand">{err("email")}</p>}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-phone" className="mb-1.5 block text-xs font-semibold text-ink">
                        Mobile Number <span className="text-brand">*</span>
                      </label>
                      <div
                        className={`flex overflow-hidden rounded-xl border bg-white focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15 ${
                          err("phone") ? "border-brand" : "border-line"
                        }`}
                      >
                        <span className="flex items-center border-r border-line bg-slate-50 px-3 text-xs font-semibold text-ink sm:text-sm">
                          +91
                        </span>
                        <input
                          id="contact-phone"
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={phone}
                          onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, "").slice(0, 10))}
                          placeholder="98765 43210"
                          className="min-w-0 flex-1 px-3.5 py-2.5 text-[13px] text-ink placeholder:text-muted/70 focus:outline-none sm:text-sm"
                        />
                      </div>
                      {err("phone") && <p className="mt-1 text-[11px] font-medium text-brand">{err("phone")}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-city" className="mb-1.5 block text-xs font-semibold text-ink">
                        City
                      </label>
                      <input
                        id="contact-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCityInput(e.target.value)}
                        placeholder="Bengaluru"
                        className={inputClass()}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold text-ink">
                      How can we help? <span className="text-brand">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your trip dates, vehicle question, or partnership details..."
                      className={`${inputClass(Boolean(err("message")))} resize-y`}
                    />
                    {err("message") && <p className="mt-1 text-[11px] font-medium text-brand">{err("message")}</p>}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <p className="text-[11px] text-muted">
                      Typical response time: under 15 minutes during support hours.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-xs font-semibold text-white shadow-[0_8px_20px_-8px_rgba(228,32,44,0.7)] transition hover:bg-brand-dark sm:text-sm"
                    >
                      <Send className="size-4" aria-hidden />
                      Send Message
                    </button>
                  </div>
                </form>
              )}
            </section>

            {/* 5. Two-Column Quick Help Cards (mirrors My Account / Preferences rows) */}
            <section className="grid gap-3 sm:grid-cols-2">
              {QUICK_HELP_LINKS.map((item) => {
                const Icon = item.icon;
                const isExternal = item.href.startsWith("tel:") || item.href.startsWith("mailto:");
                const cardClass =
                  "group flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-[0_8px_24px_-20px_rgba(11,17,25,0.35)] transition hover:border-brand/40 hover:shadow-md";
                const content = (
                  <>
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blush text-brand">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-ink group-hover:text-brand transition-colors">
                          {item.title}
                        </h3>
                        <p className="truncate text-xs text-muted">{item.desc}</p>
                      </div>
                    </div>
                    <ChevronRight
                      className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand"
                      aria-hidden
                    />
                  </>
                );

                return isExternal ? (
                  <a key={item.title} href={item.href} className={cardClass}>
                    {content}
                  </a>
                ) : (
                  <Link key={item.title} href={item.href} className={cardClass}>
                    {content}
                  </Link>
                );
              })}
            </section>

            {/* 6. Pickup Hubs & Operating Hours */}
            <section
              id="pickup-hubs"
              className="rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_-20px_rgba(11,17,25,0.35)] sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-blush text-brand">
                    <MapPin className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-ink sm:text-lg">Popular Pickup Hubs</h2>
                    <p className="text-xs text-muted">Visit or pick up verified vehicles across key cities</p>
                  </div>
                </div>
                <Link
                  href="/vehicles"
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline"
                >
                  View Fleet <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {HUB_LOCATIONS.map((hub) => (
                  <div
                    key={hub.city}
                    className="rounded-xl border border-line bg-gray-50/60 p-4 transition hover:border-brand/30 hover:bg-white"
                  >
                    <h3 className="text-sm font-bold text-ink">{hub.city}</h3>
                    <p className="mt-1 text-xs text-muted">{hub.address}</p>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                      <Clock className="size-3" aria-hidden />
                      {hub.hours}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 7. Frequently Asked Questions */}
            <section
              id="contact-faqs"
              className="rounded-2xl border border-line bg-white p-5 shadow-[0_8px_24px_-20px_rgba(11,17,25,0.35)] sm:p-6"
            >
              <div className="flex items-center gap-3 border-b border-line pb-4">
                <span className="grid size-10 place-items-center rounded-xl bg-blush text-brand">
                  <HelpCircle className="size-5" aria-hidden />
                </span>
                <div>
                  <h2 className="text-base font-bold text-ink sm:text-lg">Frequently Asked Questions</h2>
                  <p className="text-xs text-muted">Quick answers before you reach out</p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {FAQ_LIST.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.question} className="overflow-hidden rounded-xl border border-line bg-gray-50/50">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-2 p-3.5 text-left text-xs font-bold text-ink"
                      >
                        <span>{faq.question}</span>
                        {isOpen ? (
                          <ChevronUp className="size-4 shrink-0 text-brand" aria-hidden />
                        ) : (
                          <ChevronDown className="size-4 shrink-0 text-muted" aria-hidden />
                        )}
                      </button>
                      {isOpen && (
                        <div className="border-t border-line/60 bg-white px-3.5 py-3 text-xs leading-relaxed text-muted">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 8. Bottom Ready to Ride Again? Banner */}
            <ContactCtaBanner />
          </div>
        </div>
      </Container>
    </div>
  );
}
