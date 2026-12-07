"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiRequest } from "../_lib/api";
import { ShieldCheck, Plus, RefreshCw, Download, XCircle, FileText } from "lucide-react";

type Employee = {
  id: number;
  employee_code: string;
  full_name: string;
  designation: string;
};

type NDA = {
  id: number;
  nda_reference: string;
  employee_id: number;
  effective_date: string;
  confidentiality_terms: string;
  ip_ownership_terms?: string | null;
  asset_return_terms?: string | null;
  additional_terms?: string | null;
  status: string;
  pdf_url?: string | null;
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
  nda_reference: "",
  employee_id: "",
  effective_date: new Date().toISOString().slice(0, 16),
  confidentiality_terms: "",
  ip_ownership_terms: "",
  asset_return_terms: "",
  additional_terms: "",
  status: "DRAFT",
};

export default function NDAsPage() {
  const [ndas, setNdas] = useState<NDA[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [form, setForm] = useState(initialForm);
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
      const [ndaResult, employeeResult] = await Promise.all([
        apiRequest<ApiEnvelope<ListData<NDA>>>("/ndas/?skip=0&limit=100"),
        apiRequest<ApiEnvelope<ListData<Employee>>>("/employees/?skip=0&limit=100"),
      ]);
      setNdas(ndaResult.data?.items || []);
      setEmployees(employeeResult.data?.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load NDAs.");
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

  async function createNDA(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      ...form,
      employee_id: Number(form.employee_id),
      effective_date: new Date(form.effective_date).toISOString(),
      ip_ownership_terms: form.ip_ownership_terms || null,
      asset_return_terms: form.asset_return_terms || null,
      additional_terms: form.additional_terms || null,
    };

    try {
      await apiRequest("/ndas/", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setMessage("NDA created successfully.");
      setForm(initialForm);
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create NDA.");
    } finally {
      setSaving(false);
    }
  }

  async function generatePdf(nda: NDA) {
    setBusyId(nda.id);
    setError("");
    setMessage("");
    try {
      const result = await apiRequest<ApiEnvelope<NDA> & { pdf_url?: string }>(
        `/ndas/${nda.id}/generate-pdf`,
        { method: "POST" },
      );
      const url = result.data?.pdf_url || result.pdf_url || nda.pdf_url;
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
        setMessage("NDA PDF generated.");
      } else {
        setMessage("PDF generation request completed. Refresh the list to check the document link.");
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "NDA PDF generation failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function cancelNDA(nda: NDA) {
    if (!window.confirm(`Cancel NDA ${nda.nda_reference}?`)) return;
    setBusyId(nda.id);
    setError("");
    setMessage("");
    try {
      await apiRequest(`/ndas/${nda.id}`, { method: "DELETE" });
      setMessage("NDA cancelled.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to cancel NDA.");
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
          <h1 className="text-3xl font-bold">Non-Disclosure Agreements</h1>
          <p className="mt-2 text-sm text-gray-400">Create and manage employee confidentiality agreements.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadData} className="rounded-lg border border-white/10 p-3 text-gray-300 hover:bg-white/5" title="Refresh">
            <RefreshCw size={18} />
          </button>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-[#e4202c] px-4 py-3 text-sm font-semibold hover:bg-[#c91823]">
            {showForm ? <XCircle size={17} /> : <Plus size={17} />}
            {showForm ? "Close form" : "Create NDA"}
          </button>
        </div>
      </div>

      {error && <div role="alert" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}
      {message && <div className="mb-4 rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-300">{message}</div>}

      {showForm && (
        <form onSubmit={createNDA} className="mb-8 rounded-2xl border border-white/10 bg-[#111] p-5 sm:p-7">
          <h2 className="mb-5 text-lg font-bold">New Non-Disclosure Agreement</h2>
          {employees.length === 0 && (
            <p className="mb-4 rounded-lg bg-yellow-500/10 p-3 text-sm text-yellow-300">
              No employees loaded. Check that your account has employees_view permission.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>NDA reference *</label>
              <input required className={inputClass} value={form.nda_reference} onChange={(e) => updateField("nda_reference", e.target.value)} placeholder="RYPP-NDA-2026-0001" />
            </div>
            <div>
              <label className={labelClass}>Employee *</label>
              <select required className={inputClass} value={form.employee_id} onChange={(e) => updateField("employee_id", e.target.value)}>
                <option value="">Select employee</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.full_name} ({employee.employee_code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Effective date and time *</label>
              <input required type="datetime-local" className={inputClass} value={form.effective_date} onChange={(e) => updateField("effective_date", e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select className={inputClass} value={form.status} onChange={(e) => updateField("status", e.target.value)}>
                <option value="DRAFT">Draft</option>
                <option value="ISSUED">Issued</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Confidentiality terms *</label>
              <textarea required rows={5} className={inputClass} value={form.confidentiality_terms} onChange={(e) => updateField("confidentiality_terms", e.target.value)} placeholder="Enter confidentiality obligations and restrictions..." />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>IP ownership terms</label>
              <textarea rows={3} className={inputClass} value={form.ip_ownership_terms} onChange={(e) => updateField("ip_ownership_terms", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Asset return terms</label>
              <textarea rows={3} className={inputClass} value={form.asset_return_terms} onChange={(e) => updateField("asset_return_terms", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Additional terms</label>
              <textarea rows={3} className={inputClass} value={form.additional_terms} onChange={(e) => updateField("additional_terms", e.target.value)} />
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button type="submit" disabled={saving || employees.length === 0} className="rounded-lg bg-[#e4202c] px-6 py-3 text-sm font-semibold disabled:opacity-50">
              {saving ? "Creating..." : "Create NDA"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="font-semibold">All NDAs</h2>
          <span className="text-xs text-gray-500">{ndas.length} records loaded</span>
        </div>
        {loading ? (
          <div className="p-10 text-center text-sm text-gray-400">Loading NDAs...</div>
        ) : ndas.length === 0 ? (
          <div className="p-10 text-center">
            <ShieldCheck className="mx-auto mb-3 text-gray-600" size={32} />
            <p className="font-medium">No NDAs found</p>
            <p className="mt-1 text-sm text-gray-500">Create your first NDA to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-white/[0.03] text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Reference</th>
                  <th className="px-5 py-4">Employee ID</th>
                  <th className="px-5 py-4">Effective date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {ndas.map((nda) => (
                  <tr key={nda.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4 font-medium">{nda.nda_reference}</td>
                    <td className="px-5 py-4 text-gray-400">#{nda.employee_id}</td>
                    <td className="px-5 py-4 text-gray-400">{new Date(nda.effective_date).toLocaleString()}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs">{nda.status}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button disabled={busyId === nda.id} onClick={() => generatePdf(nda)} title="Generate PDF" className="rounded-lg border border-white/10 p-2 text-gray-300 hover:border-[#e4202c] hover:text-white disabled:opacity-40">
                          <Download size={16} />
                        </button>
                        {nda.status !== "CANCELLED" && (
                          <button disabled={busyId === nda.id} onClick={() => cancelNDA(nda)} title="Cancel NDA" className="rounded-lg border border-white/10 p-2 text-gray-400 hover:border-red-500 hover:text-red-400 disabled:opacity-40">
                            <XCircle size={16} />
                          </button>
                        )}
                        {nda.pdf_url && (
                          <a href={nda.pdf_url} target="_blank" rel="noreferrer" title="Open PDF" className="rounded-lg border border-white/10 p-2 text-[#e4202c] hover:bg-white/5">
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
