import type { Metadata } from "next";
import { Header } from "@/app/_components/Header";
import { Footer } from "@/app/_components/Footer";
import { ContactPageContent } from "./_components/ContactPageContent";

export const metadata: Metadata = {
  title: "Contact Us | RYPP – Ride Your Way",
  description:
    "Get in touch with RYPP for vehicle rental bookings, 24/7 roadside assistance, fleet partnerships, and customer support across India.",
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#f8f9fa]">
        <ContactPageContent />
      </main>
      <Footer />
    </>
  );
}
