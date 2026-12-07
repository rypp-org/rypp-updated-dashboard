"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck, Search, CheckCircle2, XCircle, Award,
  UserRound, Building2, ArrowLeft, LockKeyhole,
  LoaderCircle, Download,
} from "lucide-react";
import styles from "./page.module.css";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

interface VerificationResult {
  certificate_number: string;
  verification_status: "VALID" | "EXPIRED" | "REVOKED" | "INVALID";
  message: string;
  title?: string | null;
  certificate_title?: string | null;
  employee_name?: string | null;
  designation?: string | null;
  issue_date?: string | null;
  expiry_date?: string | null;
  pdf_url?: string | null;
}

export default function CertificateVerificationPage() {
  const [certificateId, setCertificateId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<VerificationResult | null>(null);

  const verifyCertificate = useCallback(async (value?: string) => {
    const number = (value ?? certificateId).trim();

    setResult(null);
    setError("");

    if (!number) {
      setError("Please enter a certificate ID to continue.");
      return;
    }

    setCertificateId(number);
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/certificates/verify/${encodeURIComponent(number)}`,
        { headers: { Accept: "application/json" }, cache: "no-store" }
      );

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.detail || "Unable to verify certificate.");
      }

      setResult(payload.data ?? payload);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the verification server."
      );
    } finally {
      setLoading(false);
    }
  }, [certificateId]);

  useEffect(() => {
    const number = new URLSearchParams(window.location.search)
      .get("certificate_id");

    if (number?.trim()) {
      setCertificateId(number.trim());
      void verifyCertificate(number.trim());
    }
  }, [verifyCertificate]);

  const status = result?.verification_status;
  const isValid = status === "VALID";

  function formatDate(value?: string | null) {
    if (!value) return "Not specified";
    const date = new Date(`${value.slice(0, 10)}T00:00:00`);
    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleDateString("en-IN", {
          day: "2-digit", month: "long", year: "numeric",
        });
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <a href="/" className={styles.logo}>
          <img src="/images/logo.png" alt="RYPP Logo" />
        </a>
        <div className={styles.secure}>
          <LockKeyhole size={14} />
          <span>SECURE VERIFICATION</span>
        </div>
      </header>

      <section className={styles.hero}>
        <div className={styles.iconCircle}>
          <ShieldCheck size={32} strokeWidth={1.7} />
        </div>

        <p className={styles.eyebrow}>RYPP CERTIFICATE PORTAL</p>
        <h1>Certificate <span>Verification</span></h1>
        <p className={styles.subtitle}>
          Verify the authenticity of an internship or experience certificate
          issued by RYPP.
        </p>

        <div className={styles.verifyCard}>
          <label htmlFor="certificateId">Certificate ID</label>
          <div className={styles.inputWrapper}>
            <Award size={19} />
            <input
              id="certificateId"
              type="text"
              placeholder="e.g. RYPP-INT-2026-0157"
              value={certificateId}
              disabled={loading}
              onChange={(e) => {
                setCertificateId(e.target.value);
                setResult(null);
                setError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") void verifyCertificate();
              }}
            />
          </div>
          <button
            onClick={() => void verifyCertificate()}
            disabled={loading}
          >
            {loading
              ? <LoaderCircle size={18} />
              : <Search size={18} />}
            {loading ? "Verifying..." : "Verify Certificate"}
          </button>
          <p className={styles.privacy}>
            <LockKeyhole size={12} />
            Your verification request is secure.
          </p>
        </div>

        {loading && (
          <div className={styles.resultSuccess}>
            <LoaderCircle size={22} />
            <div>
              <strong>Checking Certificate</strong>
              <p>Verifying against official RYPP records...</p>
            </div>
          </div>
        )}

        {result && (
          <div className={isValid ? styles.resultSuccess : styles.resultError}>
            {isValid ? <CheckCircle2 size={22} /> : <XCircle size={22} />}
            <div>
              <strong>
                {isValid ? "Certificate Verified" :
                  status === "EXPIRED" ? "Certificate Expired" :
                  status === "REVOKED" ? "Certificate Revoked" :
                  "Certificate Not Valid"}
              </strong>
              <p>{result.message}</p>
            </div>
          </div>
        )}

        {error && (
          <div className={styles.resultError} role="alert">
            <XCircle size={22} />
            <div>
              <strong>Verification Failed</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        {result && (
          <div className={styles.verifyCard}>
            <h3>Certificate Details</h3>
            <p><strong>Certificate ID:</strong> {result.certificate_number}</p>
            <p><strong>Employee:</strong> {result.employee_name || "Not available"}</p>
            <p><strong>Designation:</strong> {result.designation || "Not available"}</p>
            <p><strong>Title:</strong> {result.certificate_title || result.title || "Not available"}</p>
            <p><strong>Issue Date:</strong> {formatDate(result.issue_date)}</p>
            <p><strong>Expiry Date:</strong> {formatDate(result.expiry_date)}</p>

            {isValid && result.pdf_url && (
              <a
                href={result.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Download size={17} /> View Official Certificate PDF
              </a>
            )}
          </div>
        )}
      </section>

      <section className={styles.info}>
        <div>
          <UserRound size={20} />
          <h3>Employee Verification</h3>
          <p>Confirm the certificate holder's identity.</p>
        </div>
        <div>
          <Building2 size={20} />
          <h3>Official RYPP Record</h3>
          <p>Verification against official company records.</p>
        </div>
        <div>
          <ShieldCheck size={20} />
          <h3>Trusted & Secure</h3>
          <p>Check the authenticity of issued certificates.</p>
        </div>
      </section>

      <footer className={styles.footer}>
        <a href="/"><ArrowLeft size={14} /> Back to RYPP</a>
        <p>© {new Date().getFullYear()} RYPP Mobility. All rights reserved.</p>
      </footer>
    </main>
  );
}
