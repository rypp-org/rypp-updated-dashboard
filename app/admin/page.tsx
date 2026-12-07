"use client";

import Link from "next/link";
import {
  FileText,
  ShieldCheck,
  Award,
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronRight,
} from "lucide-react";

const modules = [
  {
    title: "Offer Letters",
    description: "Create, view, manage and generate employee offer letter PDFs.",
    href: "/admin/offer-letters",
    icon: FileText,
  },
  {
    title: "Non-Disclosure Agreements",
    description: "Manage employee NDAs, confidentiality terms and PDF documents.",
    href: "/admin/ndas",
    icon: ShieldCheck,
  },
  {
    title: "Certificates",
    description: "Manage internship completion certificates, verify records and email certificate PDFs to employees.",
    href: "/admin/certificates",
    icon: Award,
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-9">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#e4202c]">
          RYPP Workspace
        </p>
        <h1 className="text-3xl font-bold sm:text-4xl">Dashboard</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-gray-400">
          Manage employee documentation and HR operations from one place.
        </p>
      </div>

      <div className="mb-8 grid gap-5 sm:grid-cols-2">
        {modules.map((module) => (
          <Link
            href={module.href}
            key={module.href}
            className="group rounded-2xl border border-white/10 bg-[#111] p-6 transition hover:border-[#e4202c]/60 hover:bg-[#151515]"
          >
            <div className="mb-6 flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e4202c]/10 text-[#e4202c]">
                <module.icon size={24} />
              </div>
              <ArrowUpRight size={20} className="text-gray-600 transition group-hover:text-[#e4202c]" />
            </div>
            <h2 className="text-xl font-bold">{module.title}</h2>
            <p className="mt-2 min-h-12 text-sm leading-6 text-gray-400">
              {module.description}
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-[#e4202c]">
              Open module <ChevronRight size={17} />
            </div>
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#111] p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-gray-300">
            <BriefcaseBusiness size={20} />
          </div>
          <div>
            <h2 className="font-semibold">HR Document Management</h2>
            <p className="mt-1 text-xs text-gray-500">Employee records and document workflows</p>
          </div>
        </div>
        <p className="mt-5 text-sm leading-6 text-gray-400">
          Select a module above to start managing employee documents. Your access is controlled by your assigned backend permissions.
        </p>
      </div>
    </div>
  );
}
