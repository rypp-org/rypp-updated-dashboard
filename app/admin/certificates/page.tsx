"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../_lib/api";
import styles from "./CertificateGenerator.module.css";


type Certificate = {
  id: number;
  certificate_number: string;
  employee_id: number;
  certificate_title: string;
  issue_date: string;
  expiry_date: string | null;
  pdf_url: string | null;
  verification_url: string | null;
  status: string;
  is_active: boolean;
};

type CertificateListEnvelope = {
  success: boolean;
  message: string;
  data: {
    items: Certificate[];
    total: number;
    skip: number;
    limit: number;
  };
};

export default function CertificateGenerator() {

  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loadingCertificates, setLoadingCertificates] = useState(true);
  const [certificateError, setCertificateError] = useState("");
  const [sendingCertificateId, setSendingCertificateId] = useState<number | null>(null);
  const [sendMessage, setSendMessage] = useState("");

  async function loadCertificates() {
    setLoadingCertificates(true);
    setCertificateError("");

    try {
      const response = await apiRequest<CertificateListEnvelope>(
        "/certificates/?skip=0&limit=100"
      );
      setCertificates(response.data?.items ?? []);
    } catch (error) {
      setCertificateError(
        error instanceof Error ? error.message : "Unable to load certificates."
      );
    } finally {
      setLoadingCertificates(false);
    }
  }

  useEffect(() => {
    loadCertificates();
  }, []);

  async function handleSendCertificate(certificate: Certificate) {
    const confirmed = window.confirm(
      `Send certificate ${certificate.certificate_number} to the employee's registered email address?`
    );

    if (!confirmed) return;

    setSendingCertificateId(certificate.id);
    setSendMessage("");
    setCertificateError("");

    try {
      const response = await apiRequest<{ message?: string }>(
        `/certificates/${certificate.id}/send`,
        { method: "POST" }
      );

      setSendMessage(
        response.message || `Certificate ${certificate.certificate_number} emailed successfully.`
      );
    } catch (error) {
      setCertificateError(
        error instanceof Error ? error.message : "Certificate email could not be sent."
      );
    } finally {
      setSendingCertificateId(null);
    }
  }

  const [form, setForm] = useState({
    employeeName: "Khadija Akter",
    designation: "React Developer Intern",
    startDate: "2026-07-01",
    endDate: "2026-09-30",
    certificateId: "RYPP-INT-2026-0157",
    issueDate: "2026-09-30",
  });

  function updateField(field: keyof typeof form, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function formatDate(value: string) {
    if (!value) return "__________";
    return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>RYPP ADMINISTRATION</p>
          <h1>Certificate Generator</h1>
          <p>Create professional internship completion certificates.</p>
        </div>
        <span className={styles.status}>LIVE PREVIEW</span>
      </header>

      <div className={styles.workspace}>
        <section className={styles.editor}>
          <h2>Certificate Details</h2>
          <p className={styles.helper}>Enter the employee details below.</p>

          <label>
            Employee Full Name
            <input
              value={form.employeeName}
              onChange={(e) => updateField("employeeName", e.target.value)}
              placeholder="Enter employee name"
            />
          </label>

          <label>
            Designation
            <input
              value={form.designation}
              onChange={(e) => updateField("designation", e.target.value)}
              placeholder="e.g. React Developer Intern"
            />
          </label>

          <div className={styles.fieldRow}>
            <label>
              Internship Start Date
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => updateField("startDate", e.target.value)}
              />
            </label>
            <label>
              Internship End Date
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => updateField("endDate", e.target.value)}
              />
            </label>
          </div>

          <label>
            Certificate ID
            <input
              value={form.certificateId}
              onChange={(e) => updateField("certificateId", e.target.value)}
            />
          </label>

          <label>
            Issue Date
            <input
              type="date"
              value={form.issueDate}
              onChange={(e) => updateField("issueDate", e.target.value)}
            />
          </label>

          <button
            className={styles.resetButton}
            onClick={() =>
              setForm({
                employeeName: "",
                designation: "",
                startDate: "",
                endDate: "",
                certificateId: "",
                issueDate: "",
              })
            }
          >
            Clear Details
          </button>
        </section>

        <section className={styles.previewSection}>
          <div className={styles.previewHeading}>
            <div>
              <h2>Certificate Preview</h2>
              <p>Changes appear automatically.</p>
            </div>
            <span>LANDSCAPE · A4</span>
          </div>

          <div className={styles.certificate}>
            <div className={styles.cornerTop} />
            <div className={styles.cornerBottom} />
            <div className={styles.certificateInner}>
              <div className={styles.topSection}>
                <div className={styles.brand}>
                  <img src="/images/logo.png" alt="RYPP" />
                  <span>RIDE YOUR WAY.</span>
                </div>
                <div className={styles.tagline}>
                  <strong>India’s Smart<br />Mobility Platform</strong>
                  <span>🚲 Bike&nbsp; | &nbsp;🚘 Car&nbsp; | &nbsp;🔑 Rentals</span>
                </div>
              </div>

              <div className={styles.ribbon}>CERTIFICATE OF</div>
              <div className={styles.titleRow}>
                <span>❧</span>
                <h2>INTERNSHIP COMPLETION</h2>
                <span>❧</span>
              </div>

              <p className={styles.presented}>THIS CERTIFICATE IS PROUDLY PRESENTED TO</p>
              <h3 className={styles.employeeName}>
                {form.employeeName || "Employee Name"}
              </h3>

              <p className={styles.description}>
                For successfully completing the Internship as a{" "}
                <strong>{form.designation || "Designation"}</strong> at <b>RYPP</b>
                <br />
                from <b>{formatDate(form.startDate)}</b> to{" "}
                <b>{formatDate(form.endDate)}</b>. During this period, valuable
                contributions were made to the development of RYPP’s mobility platform.
              </p>

              <div className={styles.achievements}>
                <div><b>⌘</b><span>Real-World<br />Project Contribution</span></div>
                <div><b>↗</b><span>Technical Skill<br />Development</span></div>
                <div><b>♧</b><span>Professional<br />Work Experience</span></div>
              </div>

              <div className={styles.bottomSection}>
                <div className={styles.certificateInfo}>
                  <div className={styles.qrPlaceholder}>QR</div>
                  <div>
                    <p><b>Certificate ID:</b> <strong>{form.certificateId || "Not assigned"}</strong></p>
                    <p><b>Issue Date:</b> {formatDate(form.issueDate)}</p>
                    <p><b>Verify Online:</b> https://rypp.in/verify</p>
                  </div>
                </div>

                <div className={styles.signature}>
                  <span>Kundan Singh</span>
                  <b>Kundan Singh</b>
                  <strong>Founder &amp; CEO</strong>
                  <small>RYPP Mobility Pvt. Ltd.</small>
                </div>
              </div>
            </div>
          </div>

          <p className={styles.note}>
            Preview only — PDF generation, QR verification and backend saving
            will be connected in the next steps.
          </p>
        </section>
      </div>

      <section className={styles.issuedSection}>
        <div className={styles.issuedHeader}>
          <div>
            <h2>Issued Certificates</h2>
            <p>Send an existing certificate PDF to the employee's registered email.</p>
          </div>
          <button
            type="button"
            className={styles.resetButton}
            onClick={loadCertificates}
            disabled={loadingCertificates}
          >
            {loadingCertificates ? "Refreshing..." : "Refresh List"}
          </button>
        </div>

        {sendMessage && (
          <p className={styles.successMessage}>{sendMessage}</p>
        )}

        {certificateError && (
          <p className={styles.errorMessage}>{certificateError}</p>
        )}

        {loadingCertificates ? (
          <p className={styles.emptyState}>Loading certificates...</p>
        ) : certificates.length === 0 ? (
          <p className={styles.emptyState}>No certificates found.</p>
        ) : (
          <div className={styles.certificateList}>
            {certificates.map((certificate) => {
              const revoked = !certificate.is_active ||
                certificate.status.toLowerCase() === "revoked";

              return (
                <div className={styles.certificateRow} key={certificate.id}>
                  <div className={styles.certificateDetails}>
                    <strong>{certificate.certificate_number}</strong>
                    <span>{certificate.certificate_title}</span>
                    <small>
                      Issue date: {certificate.issue_date}
                      {" ? "}
                      Status: {certificate.status}
                    </small>
                    {certificate.pdf_url && (
                      <a href={certificate.pdf_url} target="_blank" rel="noreferrer">
                        View PDF
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    className={styles.sendButton}
                    disabled={
                      !certificate.pdf_url ||
                      revoked ||
                      sendingCertificateId === certificate.id
                    }
                    onClick={() => handleSendCertificate(certificate)}
                  >
                    {sendingCertificateId === certificate.id
                      ? "Sending..."
                      : "Send Certificate"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

    </main>
  );
}
