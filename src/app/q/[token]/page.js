"use client";

import { useEffect, useState } from "react";
import { ExternalLink, LoaderCircle, QrCode } from "lucide-react";

export default function PublicQrPage({ params }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.resolve(params)
      .then(({ token }) => fetch(`/api/public/qr/${token}`))
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.status === "NOT_FOUND" ? "QR code not found" : "This QR code is not active");
        setData(result);
      })
      .catch((reason) => setError(reason.message));
  }, [params]);

  if (!data && !error) return <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white"><LoaderCircle className="animate-spin" /></main>;
  if (error) return <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-center"><div><QrCode className="mx-auto mb-5 text-indigo-400" size={48} /><h1 className="text-2xl font-black text-white">{error}</h1><p className="mt-2 text-slate-400">Please contact the business owner for a new QR code.</p></div></main>;

  return <main className="min-h-screen bg-slate-100 px-5 py-10 text-slate-900"><div className="mx-auto max-w-lg overflow-hidden rounded-3xl bg-white shadow-xl"><div className="bg-gradient-to-br from-indigo-600 to-slate-950 px-7 py-12 text-white"><QrCode size={34} /><h1 className="mt-6 text-4xl font-black">{data.businessName}</h1>{data.contactPerson && <p className="mt-2 text-indigo-100">{data.contactPerson}</p>}</div><div className="space-y-3 p-7">{data.phone && <a href={`tel:${data.phone}`} className="block rounded-xl bg-slate-100 px-4 py-3 font-bold text-indigo-700">Call {data.phone}</a>}{data.socialLinks?.map((link) => <a key={link._id || link.value} href={link.value} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 font-bold"><span>{link.title}</span><ExternalLink size={17} /></a>)}</div></div></main>;
}
