"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { API_V1 } from "../admin/_lib/api";
import { FileText, CheckCircle2, XCircle, Loader2 } from "lucide-react";

type Offer = {
  offer_reference: string;
  candidate_name: string;
  issue_date: string;
  designation: string;
  employment_type?: string | null;
  duration?: string | null;
  joining_date?: string | null;
  completion_date?: string | null;
  compensation?: string | null;
  work_mode?: string | null;
  scope_of_work?: string | null;
  terms_and_conditions?: string | null;
  project_roadmap?: string | null;
  pdf_url?: string | null;
  status: string;
  token_expires_at?: string | null;
};

type Envelope<T> = {
  success: boolean;
  message?: string;
  data: T;
};

function OfferResponseContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [offer, setOffer] = useState<Offer | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [decision, setDecision] = useState("");

  useEffect(() => {
    if (!token) {
      setError("This offer link is incomplete. Please use the link received in your email.");
      setLoading(false);
      return;
    }

    let active = true;

    async function loadOffer() {
      try {
        const response = await fetch(
          `${API_V1}/offer-letters/public/${encodeURIComponent(token!)}`,
          { cache: "no-store" },
        );
        const result = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            typeof result?.detail === "string"
              ? result.detail
              : result?.message || "This offer link is invalid or has expired.",
          );
        }

        if (active) setOffer(result.data as Offer);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load this offer.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOffer();

    return () => {
      active = false;
    };
  }, [token]);

  async function respond(responseChoice: "ACCEPT" | "REJECT") {
    if (!token) return;

    const confirmation =
      responseChoice === "ACCEPT"
        ? "Are you sure you want to accept this offer?"
        : "Are you sure you want to reject this offer?";

    if (!window.confirm(confirmation)) return;

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_V1}/offer-letters/public/${encodeURIComponent(token)}/respond`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ response: responseChoice }),
        },
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          typeof result?.detail === "string"
            ? result.detail
            : result?.message || "Unable to submit your response.",
        );
      }

      const status = result?.data?.status || (responseChoice === "ACCEPT" ? "ACCEPTED" : "REJECTED");
      setDecision(status);
      setMessage(
        status === "ACCEPTED"
          ? "Thank you. Your offer has been accepted successfully."
          : "Your decision to reject this offer has been recorded.",
      );
      setOffer((current) => current ? { ...current, status } : current);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit your response.");
    } finally {
      setSubmitting(false);
    }
  }

  const labelClass = "text-xs font-medium uppercase tracking-wider text-gray-500";
  const valueClass = "mt-1 text-sm text-white";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] px-4 py-10 text-white">
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#111] shadow-2xl">
        <header className="border-b border-white/10 px-6 py-7 sm:px-9">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e4202c] text-xl font-black">R</div>
            <div>
              <p className="text-xl font-black tracking-wide">RYPP</p>
              <p className="text-xs text-gray-500">Ride Your Way</p>
            </div>
          </div>
          <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-[#e4202c]">Human Resources</p>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Offer Letter</h1>
          <p className="mt-2 text-sm text-gray-400">Review your offer details and submit your decision.</p>
        </header>

        <section className="p-6 sm:p-9">
          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-gray-400">
              <Loader2 className="animate-spin" /> Loading your offer...
            </div>
          ) : error && !offer ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-300">
              {error}
            </div>
          ) : offer ? (
            <>
              <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className={labelClass}>Offer reference</p>
                  <p className="mt-1 font-semibold">{offer.offer_reference}</p>
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold">{decision || offer.status}</span>
              </div>

              <div className="grid gap-5 rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:grid-cols-2">
                <div><p className={labelClass}>Candidate</p><p className={valueClass}>{offer.candidate_name}</p></div>
                <div><p className={labelClass}>Designation</p><p className={valueClass}>{offer.designation}</p></div>
                <div><p className={labelClass}>Employment type</p><p className={valueClass}>{offer.employment_type || "?"}</p></div>
                <div><p className={labelClass}>Duration</p><p className={valueClass}>{offer.duration || "?"}</p></div>
                <div><p className={labelClass}>Issue date</p><p className={valueClass}>{offer.issue_date}</p></div>
                <div><p className={labelClass}>Joining date</p><p className={valueClass}>{offer.joining_date || "?"}</p></div>
                <div><p className={labelClass}>Completion date</p><p className={valueClass}>{offer.completion_date || "?"}</p></div>
                <div><p className={labelClass}>Compensation</p><p className={valueClass}>{offer.compensation || "?"}</p></div>
                <div><p className={labelClass}>Work mode</p><p className={valueClass}>{offer.work_mode || "?"}</p></div>
              </div>

              {offer.scope_of_work && (
                <div className="mt-6">
                  <h2 className="font-semibold">Scope of Work</h2>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-400">{offer.scope_of_work}</p>
                </div>
              )}

              {offer.project_roadmap && (
                <div className="mt-6">
                  <h2 className="font-semibold">Project Roadmap</h2>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-400">{offer.project_roadmap}</p>
                </div>
              )}

              {offer.terms_and_conditions && (
                <div className="mt-6">
                  <h2 className="font-semibold">Terms and Conditions</h2>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-400">{offer.terms_and_conditions}</p>
                </div>
              )}

              {offer.pdf_url && (
                <a href={offer.pdf_url} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#ff515b] hover:underline">
                  <FileText size={17} /> View offer letter PDF
                </a>
              )}

              {error && <p role="alert" className="mt-5 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
              {message && (
                <div className="mt-5 flex items-start gap-3 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300">
                  <CheckCircle2 size={19} className="mt-0.5 shrink-0" /> {message}
                </div>
              )}

              {decision || offer.status === "ACCEPTED" || offer.status === "REJECTED" ? (
                <div className="mt-7 rounded-xl border border-white/10 p-5 text-center">
                  <CheckCircle2 className="mx-auto mb-2 text-green-400" size={28} />
                  <p className="font-semibold">Your response has been recorded.</p>
                  <p className="mt-1 text-sm text-gray-400">You do not need to submit another response.</p>
                </div>
              ) : offer.status !== "ISSUED" ? (
                <p className="mt-7 rounded-lg bg-yellow-500/10 p-4 text-sm text-yellow-300">
                  This offer is not currently accepting responses.
                </p>
              ) : (
                <div className="mt-8 border-t border-white/10 pt-6">
                  <p className="mb-4 text-sm text-gray-400">Please review the details above and choose your response.</p>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      disabled={submitting}
                      onClick={() => respond("ACCEPT")}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#e4202c] px-5 py-3 font-semibold hover:bg-[#c91823] disabled:opacity-50"
                    >
                      {submitting ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                      Accept Offer
                    </button>
                    <button
                      disabled={submitting}
                      onClick={() => respond("REJECT")}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 px-5 py-3 font-semibold text-gray-300 hover:bg-white/5 disabled:opacity-50"
                    >
                      <XCircle size={18} /> Reject Offer
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </section>

        <footer className="border-t border-white/10 px-6 py-5 text-center text-xs text-gray-600">
          RYPP ? Ride Your Way
        </footer>
      </div>
    </main>
  );
}

export default function OfferResponsePage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-[#080808] text-gray-400">Loading offer...</main>}>
      <OfferResponseContent />
    </Suspense>
  );
}
