"use client";

import { LogOut, QrCode } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function EmployeePage() { const [codes, setCodes] = useState([]); const [quota, setQuota] = useState({ qrUsed: 0, qrLimit: 0 });

  const router = useRouter();
  useEffect(() => {
    fetch("/api/auth/me").then(async (response) => {
      const data = await response.json();
      if (!response.ok || data.user?.role !== "EMPLOYEE") router.replace("/");
    }).catch(() => router.replace("/"));
    fetch("/api/employee/qr").then((response) => response.json()).then((data) => { if (data.codes) { setCodes(data.codes); setQuota(data.employee); } });
  }, [router]);
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/"); router.refresh(); }
  return <main className="min-h-screen bg-slate-100 text-slate-900"><aside className="fixed hidden h-screen w-64 bg-slate-950 p-6 text-white md:block"><div className="flex items-center gap-3 text-xl font-black"><span className="rounded-xl bg-indigo-500 p-2"><QrCode size={20} /></span>Tably</div><p className="mt-12 text-xs font-bold uppercase tracking-widest text-slate-500">Employee menu</p><div className="mt-3 rounded-xl bg-indigo-600 px-4 py-3 font-bold">Overview</div><a href="/employee/qr-codes" className="mt-2 block px-4 py-3 text-slate-400 transition hover:text-white">My QR codes</a><a href="/employee/activate" className="px-4 py-3 text-slate-400 transition hover:text-white">Activate QR</a></aside><section className="md:ml-64"><header className="flex items-center justify-between border-b bg-white px-6 py-5"><div><p className="text-sm text-slate-500">Employee workspace</p><h1 className="text-2xl font-black">Good morning 👋</h1></div><button onClick={logout} className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50"><LogOut size={17} /> Sign out</button></header><div className="p-6"><section className="rounded-3xl bg-gradient-to-br from-indigo-600 to-slate-950 p-8 text-white"><div className="flex items-start justify-between"><div><p className="text-sm font-bold uppercase tracking-widest text-indigo-200">Your workspace</p><h2 className="mt-3 text-3xl font-black">QR activation center</h2><p className="mt-3 max-w-xl text-indigo-100">Manage the QR codes assigned to you and track activation progress from one place.</p></div><QrCode className="hidden text-indigo-200 sm:block" size={64} /></div></section><div className="mt-6 grid gap-4 sm:grid-cols-3"><Metric icon={QrCode} label="QR Used" value={quota.qrUsed} note="Total assigned" /><Metric icon={QrCode} label="Active" value={codes.filter((qr) => qr.status === "ACTIVE").length} note="Activated QR codes" /><Metric icon={QrCode} label="Pending" value={Math.max(0, quota.qrUsed - codes.filter((qr) => qr.status === "ACTIVE").length)} note="QRs left to activate" /></div><div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_.8fr]"><section className="rounded-2xl bg-white p-6 ring-1 ring-slate-200"><div className="flex items-center justify-between"><div><h2 className="text-lg font-black">My QR codes</h2><p className="mt-1 text-sm text-slate-500">Codes assigned by your super admin</p></div><QrCode className="text-indigo-600" /></div><div className="mt-6 space-y-3">{codes.filter((qr) => qr.status !== "ACTIVE").length ? codes.filter((qr) => qr.status !== "ACTIVE").map((qr) => <div key={qr._id} className="flex items-center justify-between rounded-xl border p-4"><div><p className="font-bold">{qr.serial}</p><p className="text-sm text-slate-500">Token: {qr.token}</p>{qr.restaurant?.salePrice != null && <p className="text-xs font-semibold text-slate-500">Sale: ${qr.restaurant.salePrice}</p>}</div><div className="flex items-center gap-3"><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{qr.status}</span><a href={`/q/${qr.token}`} target="_blank" className="text-sm font-bold text-indigo-600">Open</a></div></div>) : <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center"><QrCode className="mx-auto text-slate-300" size={40} /><p className="mt-3 font-bold text-slate-700">No QR codes assigned</p><p className="mt-1 text-sm text-slate-500">Your assigned codes will appear here.</p></div>}</div></section></div></div></section></main>;



}

function Metric({ icon: Icon, label, value, note }) { return <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200"><Icon className="text-indigo-600" size={21} /><p className="mt-5 text-sm text-slate-500">{label}</p><p className="mt-1 text-3xl font-black">{value}</p><p className="mt-2 text-xs font-semibold text-slate-400">{note}</p></div>; }
