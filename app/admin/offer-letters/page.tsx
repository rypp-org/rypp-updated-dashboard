"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiRequest } from "../_lib/api";
import { FileText, Plus, RefreshCw, Download, XCircle, Send, Award } from "lucide-react";

type Employee = {
  id: number;
  employee_code: string;
  full_name: string;
  designation: string;
  email?: string | null;
};

type Offer = {
  id: number;
  offer_reference: string;
  employee_id: number;
  issue_date: string;
  designation: string;
  employment_type?: string | null;
  duration?: string | null;
  joining_date?: string | null;
  compensation?: string | null;
  work_mode?: string | null;
  scope_of_work?: string | null;
  terms_and_conditions?: string | null;
  project_roadmap?: string | null;
  status: string;
  pdf_url?: string | null;
  completion_date?: string | null;
  sent_at?: string | null;
  candidate_responded_at?: string | null;
  certificate_id?: number | null;
  certificate_issued_at?: string | null;
};

type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
};

type ListData<T> = {
  items: T[];
  total: number;
  skip: number;
  limit: number;
};

const initialForm = {
  offer_reference: "",
  employee_id: "",
  issue_date: new Date().toISOString().slice(0, 10),
  designation: "",
  employment_type: "Internship",
  duration: "",
  joining_date: "",
  completion_date: "",
  compensation: "",
  work_mode: "Remote",
  scope_of_work: "",
  terms_and_conditions: "",
  project_roadmap: "",
  status: "DRAFT",
};

export default function OfferLettersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [form, setForm] = useState(initialForm);
  const [showNewEmployeeForm, setShowNewEmployeeForm] = useState(false);
  const [creatingEmployee, setCreatingEmployee] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    employee_code: `RYPP-EMP-${Date.now()}`,
    full_name: "",
    designation: "",
    joining_date: "",
    email: "",
    phone: "",
    department: "",
  });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [offerResult, employeeResult] = await Promise.all([
        apiRequest<ApiEnvelope<ListData<Offer>>>("/offer-letters/?skip=0&limit=100"),
        apiRequest<ApiEnvelope<ListData<Employee>>>("/employees/?skip=0&limit=100"),
      ]);
      setOffers(offerResult.data?.items || []);
      setEmployees(employeeResult.data?.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load offer letters.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function updateField(name: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleEmployeeChange(value: string) {
    if (value === "__add_new__") {
      setForm((current) => ({ ...current, employee_id: "" }));
      setShowNewEmployeeForm(true);
      return;
    }
    setShowNewEmployeeForm(false);
    const employee = employees.find((item) => String(item.id) === value);
    setForm((current) => ({
      ...current,
      employee_id: value,
      designation: employee?.designation || current.designation,
    }));
  }

  function updateNewEmployee(name: keyof typeof newEmployee, value: string) {
    setNewEmployee((current) => ({ ...current, [name]: value }));
  }

  async function createEmployee() {
    setCreatingEmployee(true);
    setError("");
    setMessage("");
    try {
      const result = await apiRequest<ApiEnvelope<Employee>>("/employees/", {
        method: "POST",
        body: JSON.stringify({
          ...newEmployee,
          email: newEmployee.email.trim() || null,
          phone: newEmployee.phone.trim() || null,
          department: newEmployee.department.trim() || null,
          employment_status: "ACTIVE",
          is_active: true,
        }),
      });

      const created = result.data;
      setEmployees((current) => [...current, created]);
      setForm((current) => ({
        ...current,
        employee_id: String(created.id),
        designation: created.designation,
        joining_date: newEmployee.joining_date,
      }));
      setShowNewEmployeeForm(false);
      setNewEmployee({
        employee_code: `RYPP-EMP-${Date.now()}`,
        full_name: "",
        designation: "",
        joining_date: "",
        email: "",
        phone: "",
        department: "",
      });
      setMessage(`Employee ${created.full_name} added and selected.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create employee.");
    } finally {
      setCreatingEmployee(false);
    }
  }

  async function createOffer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      ...form,
      employee_id: Number(form.employee_id),
      duration: form.duration || null,
      joining_date: form.joining_date || null,
      completion_date: form.completion_date || null,
      compensation: form.compensation || null,
      scope_of_work: form.scope_of_work || null,
      terms_and_conditions: form.terms_and_conditions || null,
      project_roadmap: form.project_roadmap || null,
    };

    try {
      await apiRequest("/offer-letters/", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setMessage("Offer letter created successfully.");
      setForm(initialForm);
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create offer letter.");
    } finally {
      setSaving(false);
    }
  }

  async function generatePdf(offer: Offer) {
    setBusyId(offer.id);
    setError("");
    setMessage("");
    try {
      const result = await apiRequest<ApiEnvelope<Offer> & { pdf_url?: string }>(
        `/offer-letters/${offer.id}/generate-pdf`,
        { method: "POST" },
      );
      const url = result.data?.pdf_url || result.pdf_url || offer.pdf_url;
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
        setMessage("Offer letter PDF generated.");
      } else {
        setMessage("PDF generation request completed. Refresh the list to check the document link.");
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF generation failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function sendOffer(offer: Offer) {
    if (!window.confirm(`Send offer ${offer.offer_reference} to the candidate by email?`)) return;

    setBusyId(offer.id);
    setError("");
    setMessage("");

    try {
      await apiRequest(`/offer-letters/${offer.id}/send`, { method: "POST" });
      setMessage(`Offer ${offer.offer_reference} sent successfully. Candidate response link has been emailed.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send offer email.");
    } finally {
      setBusyId(null);
    }
  }

  async function completeInternship(offer: Offer) {
    if (!window.confirm(`Confirm internship completion and generate certificate for ${offer.offer_reference}?`)) return;

    setBusyId(offer.id);
    setError("");
    setMessage("");

    try {
      const result = await apiRequest<ApiEnvelope<{ certificate_id?: number }>>(
        `/offer-letters/${offer.id}/complete-internship`,
        { method: "POST" },
      );

      const certificate = result.data;
      setMessage(
        certificate?.certificate_id
          ? `Internship completed. Certificate generated successfully (ID: ${certificate.certificate_id}).`
          : "Internship completion confirmed and certificate generated.",
      );

      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete internship.");
    } finally {
      setBusyId(null);
    }
  }

  async function cancelOffer(offer: Offer) {
    if (!window.confirm(`Cancel offer ${offer.offer_reference}?`)) return;
    setBusyId(offer.id);
    setError("");
    setMessage("");
    try {
      await apiRequest(`/offer-letters/${offer.id}`, { method: "DELETE" });
      setMessage("Offer letter cancelled.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to cancel offer letter.");
    } finally {
      setBusyId(null);
    }
  }

  const inputClass = "w-full rounded-lg border border-white/10 bg-[#080808] px-3 py-2.5 text-sm text-white outline-none focus:border-[#e4202c]";
  const labelClass = "mb-1.5 block text-xs font-medium text-gray-400";

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#e4202c]">HR Documents</p>
          <h1 className="text-3xl font-bold">Offer Letters</h1>
          <p className="mt-2 text-sm text-gray-400">Create and manage employee offer letters.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadData} className="rounded-lg border border-white/10 p-3 text-gray-300 hover:bg-white/5" title="Refresh">
            <RefreshCw size={18} />
          </button>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-[#e4202c] px-4 py-3 text-sm font-semibold hover:bg-[#c91823]">
            {showForm ? <XCircle size={17} /> : <Plus size={17} />}
            {showForm ? "Close form" : "Create offer"}
          </button>
        </div>
      </div>

      {error && <div role="alert" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}
      {message && <div className="mb-4 rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-300">{message}</div>}

      {showForm && (
        <form onSubmit={createOffer} className="mb-8 rounded-2xl border border-white/10 bg-[#111] p-5 sm:p-7">
          <h2 className="mb-5 text-lg font-bold">New Offer Letter</h2>
          {employees.length === 0 && (
            <p className="mb-4 rounded-lg bg-yellow-500/10 p-3 text-sm text-yellow-300">
              No employees loaded. Check that your account has employees_view permission.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={labelClass}>Offer reference *</label>
              <input required className={inputClass} value={form.offer_reference} onChange={(e) => updateField("offer_reference", e.target.value)} placeholder="RYPP-OFFER-2026-0001" />
            </div>
            <div>
              <label className={labelClass}>Employee *</label>
              <select required className={inputClass} value={form.employee_id} onChange={(e) => handleEmployeeChange(e.target.value)}>
                <option value="">Select employee</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.full_name} ({employee.employee_code})
                  </option>
                ))}
                <option value="__add_new__">+ Add New Employee</option>
              </select>
            </div>
            {showNewEmployeeForm && (
              <div className="sm:col-span-2 lg:col-span-3 rounded-xl border border-[#e4202c]/30 bg-white/[0.03] p-4">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="font-semibold">Add New Employee</h3>
                  <button type="button" onClick={() => setShowNewEmployeeForm(false)} className="text-sm text-gray-400 hover:text-white">Cancel</button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className={labelClass}>Employee code</label>
                    <input className={inputClass} value={newEmployee.employee_code} readOnly />
                  </div>
                  <div>
                    <label className={labelClass}>Full name *</label>
                    <input required className={inputClass} value={newEmployee.full_name} onChange={(e) => updateNewEmployee("full_name", e.target.value)} placeholder="Employee full name" />
                  </div>
                  <div>
                    <label className={labelClass}>Designation *</label>
                    <input required className={inputClass} value={newEmployee.designation} onChange={(e) => updateNewEmployee("designation", e.target.value)} placeholder="e.g. React.js Intern" />
                  </div>
                  <div>
                    <label className={labelClass}>Joining date *</label>
                    <input required type="date" className={inputClass} value={newEmployee.joining_date} onChange={(e) => updateNewEmployee("joining_date", e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>Email</label>
                    <input type="email" className={inputClass} value={newEmployee.email} onChange={(e) => updateNewEmployee("email", e.target.value)} placeholder="employee@example.com" />
                  </div>
                  <div>
                    <label className={labelClass}>Phone</label>
                    <input className={inputClass} value={newEmployee.phone} onChange={(e) => updateNewEmployee("phone", e.target.value)} placeholder="Phone number" />
                  </div>
                  <div>
                    <label className={labelClass}>Department</label>
                    <input className={inputClass} value={newEmployee.department} onChange={(e) => updateNewEmployee("department", e.target.value)} placeholder="e.g. Technology" />
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <button type="button" disabled={creatingEmployee || !newEmployee.full_name.trim() || !newEmployee.designation.trim() || !newEmployee.joining_date} onClick={createEmployee} className="rounded-lg bg-[#e4202c] px-5 py-2.5 text-sm font-semibold disabled:opacity-50">
                    {creatingEmployee ? "Saving employee..." : "Save & Select Employee"}
                  </button>
                </div>
              </div>
            )}
            <div>
              <label className={labelClass}>Issue date *</label>
              <input required type="date" className={inputClass} value={form.issue_date} onChange={(e) => updateField("issue_date", e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Designation *</label>
              <input required className={inputClass} value={form.designation} onChange={(e) => updateField("designation", e.target.value)} placeholder="e.g. React.js Intern" />
            </div>
            <div>
              <label className={labelClass}>Employment type</label>
              <select className={inputClass} value={form.employment_type} onChange={(e) => updateField("employment_type", e.target.value)}>
                <option>Internship</option><option>Full-time</option><option>Part-time</option><option>Contract</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Duration</label>
              <input className={inputClass} value={form.duration} onChange={(e) => updateField("duration", e.target.value)} placeholder="e.g. 3 months" />
            </div>
            <div>
              <label className={labelClass}>Joining date</label>
              <input type="date" className={inputClass} value={form.joining_date} onChange={(e) => updateField("joining_date", e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Internship completion date</label>
              <input type="date" min={form.joining_date || form.issue_date} className={inputClass} value={form.completion_date} onChange={(e) => updateField("completion_date", e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Compensation</label>
              <input className={inputClass} value={form.compensation} onChange={(e) => updateField("compensation", e.target.value)} placeholder="e.g. Unpaid internship" />
            </div>
            <div>
              <label className={labelClass}>Work mode</label>
              <select className={inputClass} value={form.work_mode} onChange={(e) => updateField("work_mode", e.target.value)}>
                <option>Remote</option><option>On-site</option><option>Hybrid</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select className={inputClass} value={form.status} onChange={(e) => updateField("status", e.target.value)}>
                <option value="DRAFT">Draft</option><option value="ISSUED">Issued</option>
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelClass}>Scope of work</label>
              <textarea rows={3} className={inputClass} value={form.scope_of_work} onChange={(e) => updateField("scope_of_work", e.target.value)} />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelClass}>Terms and conditions</label>
              <textarea rows={3} className={inputClass} value={form.terms_and_conditions} onChange={(e) => updateField("terms_and_conditions", e.target.value)} />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelClass}>Project roadmap</label>
              <textarea rows={3} className={inputClass} value={form.project_roadmap} onChange={(e) => updateField("project_roadmap", e.target.value)} />
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button type="submit" disabled={saving || employees.length === 0} className="rounded-lg bg-[#e4202c] px-6 py-3 text-sm font-semibold disabled:opacity-50">
              {saving ? "Creating..." : "Create offer letter"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="font-semibold">All offer letters</h2>
          <span className="text-xs text-gray-500">{offers.length} records loaded</span>
        </div>
        {loading ? (
          <div className="p-10 text-center text-sm text-gray-400">Loading offer letters...</div>
        ) : offers.length === 0 ? (
          <div className="p-10 text-center">
            <FileText className="mx-auto mb-3 text-gray-600" size={32} />
            <p className="font-medium">No offer letters found</p>
            <p className="mt-1 text-sm text-gray-500">Create your first offer letter to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-white/[0.03] text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Reference</th>
                  <th className="px-5 py-4">Employee ID</th>
                  <th className="px-5 py-4">Designation</th>
                  <th className="px-5 py-4">Issue date</th>
                  <th className="px-5 py-4">Completion date</th>
                  <th className="px-5 py-4">Status / Response</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {offers.map((offer) => (
                  <tr key={offer.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4 font-medium">{offer.offer_reference}</td>
                    <td className="px-5 py-4 text-gray-400">#{offer.employee_id}</td>
                    <td className="px-5 py-4 text-gray-300">{offer.designation}</td>
                    <td className="px-5 py-4 text-gray-400">{offer.issue_date}</td>
                    <td className="px-5 py-4 text-gray-400">{offer.completion_date || "?"}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs">{offer.status}</span>
                      {offer.candidate_responded_at && (
                        <p className="mt-1 text-xs text-gray-500">
                          Responded: {new Date(offer.candidate_responded_at).toLocaleString()}
                        </p>
                      )}
                      {offer.sent_at && (
                        <p className="mt-1 text-xs text-gray-500">
                          Sent: {new Date(offer.sent_at).toLocaleDateString()}
                        </p>
                      )}
                      {offer.certificate_id && (
                        <p className="mt-1 text-xs text-green-400">Certificate #{offer.certificate_id} issued</p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button disabled={busyId === offer.id} onClick={() => generatePdf(offer)} title="Generate PDF" className="rounded-lg border border-white/10 p-2 text-gray-300 hover:border-[#e4202c] hover:text-white disabled:opacity-40">
                          <Download size={16} />
                        </button>
                        {["DRAFT", "ISSUED"].includes(offer.status) && (
                          <button
                            disabled={busyId === offer.id}
                            onClick={() => sendOffer(offer)}
                            title="Send offer email to candidate"
                            className="rounded-lg border border-white/10 p-2 text-gray-300 hover:border-[#e4202c] hover:text-white disabled:opacity-40"
                          >
                            <Send size={16} />
                          </button>
                        )}
                        {offer.status === "ACCEPTED" && !offer.certificate_id && (
                          <button
                            disabled={busyId === offer.id || !offer.completion_date}
                            onClick={() => completeInternship(offer)}
                            title={offer.completion_date ? "Confirm completion and generate certificate" : "Set completion date first"}
                            className="rounded-lg border border-white/10 p-2 text-green-400 hover:border-green-500 disabled:opacity-40"
                          >
                            <Award size={16} />
                          </button>
                        )}
                        {offer.status !== "CANCELLED" && offer.status !== "ACCEPTED" && offer.status !== "REJECTED" && (
                          <button disabled={busyId === offer.id} onClick={() => cancelOffer(offer)} title="Cancel offer" className="rounded-lg border border-white/10 p-2 text-gray-400 hover:border-red-500 hover:text-red-400 disabled:opacity-40">
                            <XCircle size={16} />
                          </button>
                        )}
                        {offer.pdf_url && (
                          <a href={offer.pdf_url} target="_blank" rel="noreferrer" title="Open PDF" className="rounded-lg border border-white/10 p-2 text-[#e4202c] hover:bg-white/5">
                            <FileText size={16} />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
