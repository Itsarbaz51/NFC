"use client";

import { useState } from "react";
import { ArrowRight, LockKeyhole, Mail, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Login failed");
        return;
      }

      window.location.assign(data.redirectTo || "/");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-900 sm:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl lg:grid-cols-2">
        <section className="hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="flex items-center gap-3 text-xl font-black"><span className="rounded-xl bg-white/15 p-2"><ShieldCheck size={22} /></span>Tably</div>
            <div className="mt-24 max-w-sm"><p className="mb-4 text-sm font-bold uppercase tracking-[0.25em] text-indigo-200">Secure workspace</p><h1 className="text-5xl font-black leading-tight">Manage every QR touchpoint.</h1><p className="mt-6 text-lg leading-8 text-indigo-100">Sign in to manage your QR inventory, employees and customer activations.</p></div>
          </div>
          <p className="text-sm text-indigo-200">Super admin & employee access</p>
        </section>

        <section className="flex items-center p-6 sm:p-12"><div className="mx-auto w-full max-w-md">
          <div className="mb-10 lg:hidden"><div className="flex items-center gap-3 text-xl font-black"><span className="rounded-xl bg-indigo-100 p-2 text-indigo-600"><ShieldCheck size={22} /></span>Tably</div></div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">Welcome back</p><h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950">Sign in to your account</h2><p className="mt-3 text-slate-500">Use your work email and password to continue.</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <label className="block text-sm font-bold text-slate-700">Work email<span className="relative mt-2 block"><Mail className="absolute left-3 top-3 text-slate-400" size={18} /><input name="email" type="email" autoComplete="email" required value={form.email} onChange={updateField} placeholder="you@company.com" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100" /></span></label>
            <label className="block text-sm font-bold text-slate-700">Password<span className="relative mt-2 block"><LockKeyhole className="absolute left-3 top-3 text-slate-400" size={18} /><input name="password" type="password" autoComplete="current-password" required value={form.password} onChange={updateField} placeholder="Enter your password" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100" /></span></label>
            {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
            <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Signing in..." : "Sign in"}{!loading && <ArrowRight size={18} />}</button>
          </form>
        </div></section>
      </div>
    </main>
  );
}
