"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Eye, EyeOff, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { adminLogin } from "../_lib/api";

export default function AdminLoginPage() {
  const router = useRouter();

  const [role, setRole] = useState<"ADMIN" | "SUPERADMIN">("ADMIN");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await adminLogin(email.trim(), password, role);
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] px-4 py-10 text-white">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-white">
          <ArrowLeft size={16} /> Back to website
        </Link>

        <div className="rounded-2xl border border-white/10 bg-[#111] p-7 shadow-2xl sm:p-9">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e4202c]">
              <ShieldCheck size={29} />
            </div>
            <h1 className="text-2xl font-bold tracking-wide">RYPP ADMIN</h1>
            <p className="mt-2 text-sm text-gray-400">Sign in to manage your workspace</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">Login as</label>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#080808] p-1">
                <button
                  type="button"
                  onClick={() => setRole("ADMIN")}
                  className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    role === "ADMIN" ? "bg-[#e4202c] text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => setRole("SUPERADMIN")}
                  className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    role === "SUPERADMIN" ? "bg-[#e4202c] text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  Super Admin
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-gray-300">Email address</label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your admin email"
                className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#e4202c]"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-gray-300">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 pr-12 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#e4202c]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#e4202c] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#c91823] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? <><Loader2 size={18} className="animate-spin" /> Signing in...</> : "Sign In"}
            </button>
          </form>

          <p className="mt-7 text-center text-xs text-gray-600">
            RYPP · Ride Your Way
          </p>
        </div>
      </div>
    </main>
  );
}
