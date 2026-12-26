"use client";
import { useEffect, useState } from "react";
import {
  Dumbbell,
  Globe2,
  Link2,
  MessageCircle,
  Phone,
  UtensilsCrossed,
} from "lucide-react";

function IconPreview({ name, image }) {
  const iconClass = "h-5 w-5";
  if (image)
    return (
      <span
        aria-hidden="true"
        className="h-5 w-5 rounded-md bg-contain bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${image})` }}
      />
    );
  if (name === "Google")
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-label="Google">
        <path
          fill="#4285F4"
          d="M21.35 11.1h-9.18v3.03h5.25c-.23 1.5-1.75 4.4-5.25 4.4-3.16 0-5.73-2.61-5.73-5.83s2.57-5.83 5.73-5.83c1.8 0 3.01.77 3.7 1.43l2.52-2.46C16.77 4.26 14.66 3.3 12.17 3.3 7.35 3.3 3.44 7.22 3.44 12.06s3.91 8.76 8.73 8.76c5.04 0 8.39-3.55 8.39-8.54 0-.57-.06-.99-.13-1.18Z"
        />
      </svg>
    );
  if (name === "Facebook")
    return (
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1877F2] font-black text-white">
        f
      </span>
    );
  if (name === "Instagram")
    return (
      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-linear-to-br from-yellow-400 via-pink-500 to-purple-700 text-xs font-black text-white">
        ◎
      </span>
    );
  if (name === "TikTok")
    return <span className="font-black text-slate-950">♪</span>;
  if (name === "WhatsApp")
    return (
      <span className="relative flex h-5 w-5 items-center justify-center">
        <MessageCircle className="absolute h-5 w-5 fill-[#25D366] text-[#25D366]" />
        <Phone className="relative h-2.5 w-2.5 text-white" />
      </span>
    );
  if (name === "YouTube")
    return (
      <span className="flex h-4 w-6 items-center justify-center rounded bg-[#FF0000] text-[10px] text-white">
        ▶
      </span>
    );
  if (name === "Menu") return <UtensilsCrossed className={iconClass} />;
  if (name === "Gym") return <Dumbbell className={iconClass} />;
  if (name === "Website") return <Globe2 className={iconClass} />;
  return <Link2 className={iconClass} />;
}

export default function ActivatePage() {
  const [codes, setCodes] = useState([]);
  const [activeCodes, setActiveCodes] = useState([]);
  const [quota, setQuota] = useState({ qrUsed: 0, qrLimit: 0 });
  const [selected, setSelected] = useState([]);
  const [editingQr, setEditingQr] = useState(null);
  const [step, setStep] = useState(1);
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState("success");
  const [form, setForm] = useState({
    businessName: "",
    category: "business",
    location: "",
    contactPerson: "",
    phone: "",
    loginEmail: "",
    directLink: false,
    salePrice: "",
    paymentNotes: "",
    socialLinks: [{ title: "", value: "" }],
  });
  useEffect(() => {
    fetch("/api/employee/qr")
      .then((r) => r.json())
      .then((d) => {
        const allCodes = d.codes || [];
        setCodes(allCodes.filter((q) => q.status === "ASSIGNED"));
        setActiveCodes(allCodes.filter((q) => q.status === "ACTIVE"));
        setQuota(d.employee || { qrUsed: 0, qrLimit: 0 });
      });
  }, []);
  const update = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));
  const updateSocial = (index, key, value) =>
    setForm((current) => ({
      ...current,
      socialLinks: current.socialLinks.map((link, i) =>
        i === index ? { ...link, [key]: value } : link,
      ),
    }));
  const addSocial = () =>
    setForm((current) => ({
      ...current,
      socialLinks: [
        ...current.socialLinks,
        { title: "", value: "", icon: "Website" },
      ],
    }));
  const removeSocial = (index) =>
    setForm((current) => ({
      ...current,
      socialLinks: current.socialLinks.filter((_, i) => i !== index),
    }));
  const startEdit = (qr) => {
    const restaurant = qr.restaurant || {};
    setEditingQr(qr);
    setSelected([qr._id]);
    setStep(1);
    setMsg("");
    setMsgType("success");
    setForm({
      businessName: restaurant.businessName || "",
      category: restaurant.category || "business",
      location: restaurant.location || "",
      contactPerson: restaurant.contactPerson || "",
      phone: restaurant.phone || "",
      loginEmail: restaurant.loginEmail || "",
      directLink: Boolean(restaurant.directLink),
      salePrice: restaurant.salePrice ?? "",
      paymentNotes: restaurant.paymentNotes || "",
      socialLinks: restaurant.socialLinks?.length
        ? restaurant.socialLinks
        : [{ title: "", value: "", icon: "Website" }],
    });
  };
  const submit = async (e) => {
    e.preventDefault();
    const editing = Boolean(editingQr);
    const response = await fetch("/api/employee/activate", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        ...(editing ? { qrId: editingQr._id } : { qrIds: selected }),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMsgType("error");
      return setMsg(
        data.error || (editing ? "Update failed" : "Activation failed"),
      );
    }
    setMsgType("success");
    setMsg(
      editing
        ? "Active QR code updated successfully"
        : `${data.count} QR codes activated successfully`,
    );
    if (editing)
      setActiveCodes((current) =>
        current.map((qr) =>
          qr._id === editingQr._id
            ? { ...qr, restaurant: { ...qr.restaurant, ...form } }
            : qr,
        ),
      );
    setEditingQr(null);
    setSelected([]);
  };
  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <a href="/employee" className="text-sm font-bold text-indigo-600">
          ← Employee overview
        </a>
        <div className="mt-5 rounded-2xl bg-white p-6 ring-1 ring-slate-200">
          <h1 className="text-3xl font-black">Activate QR codes</h1>
          <p className="mt-1 text-sm text-slate-500">
            Select one or multiple assigned QR codes, then complete the business
            profile.
          </p>
          <div className="mt-4 inline-flex rounded-xl bg-indigo-50 px-4 py-3">
            <span className="text-sm font-bold text-indigo-700">
              QR Used: {quota.qrUsed} / {quota.qrLimit}
            </span>
          </div>
          {msg && (
            <p
              className={`mt-4 rounded-lg border p-3 ${msgType === "error" ? "border-red-200 bg-red-50 font-semibold text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}
            >
              {msg}
            </p>
          )}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {codes.map((qr) => (
              <label
                key={qr._id}
                className="flex cursor-pointer items-center gap-3 rounded-xl border p-4"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(qr._id)}
                  onChange={() =>
                    setSelected((s) =>
                      s.includes(qr._id)
                        ? s.filter((id) => id !== qr._id)
                        : [...s, qr._id],
                    )
                  }
                />
                <span>
                  <b>{qr.serial}</b>
                  <small className="ml-2 text-slate-500">{qr.token}</small>
                </span>
              </label>
            ))}
          </div>
          {activeCodes.length > 0 && (
            <section className="mt-8 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold text-slate-900">Active QR codes</h2>
                  <p className="text-sm text-slate-500">
                    Edit the profile linked to an active QR code.
                  </p>
                </div>
                {editingQr && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingQr(null);
                      setSelected([]);
                    }}
                    className="text-sm font-bold text-slate-600"
                  >
                    Cancel edit
                  </button>
                )}
              </div>
              <div className="mt-3 space-y-2">
                {activeCodes.map((qr) => (
                  <div
                    key={qr._id}
                    className="flex items-center justify-between gap-3 rounded-lg bg-white p-3 ring-1 ring-emerald-100"
                  >
                    <div>
                      <b>{qr.serial}</b>
                      <p className="text-xs text-slate-500">
                        {qr.restaurant?.businessName || qr.token}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startEdit(qr)}
                      className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-bold text-white"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
          <form onSubmit={submit} className="mt-8">
            <p className="mb-4 text-sm font-bold text-indigo-600">
              {editingQr ? "Edit active QR profile" : `Step ${step} of 4`}
            </p>
            {step === 1 && (
              <section>
                <h2 className="text-xl font-bold">Step 2: Customer Account</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    [
                      "businessName",
                      "Company / Business Name",
                      "Blue Lagoon Bistro",
                    ],
                    ["contactPerson", "Owner / Contact Person", "David Miller"],
                    ["category", "Business Type", "Restaurant / Cafe / Clothing shop"],
                    ["location", "Location (Optional)", "Connaught Place, Delhi"],
                    ["phone", "Phone Number (Optional)", "+1 555 456 7890"],
                    ["loginEmail", "Login Email", "owner@example.com"],
                  ].map(([key, label, placeholder]) => (
                    <label key={key} className="text-sm font-semibold">
                      {label}
                      <input
                        required={key !== "phone"}
                        value={form[key]}
                        placeholder={placeholder}
                        onChange={(e) => update(key, e.target.value)}
                        className="mt-1 w-full rounded-lg border px-3 py-2"
                      />
                    </label>
                  ))}
                </div>
              </section>
            )}
            {step === 2 && (
              <section>
                <h2 className="text-xl font-bold">
                  Step 3: Pre-configure Stand & Social Handles
                </h2>
                <div className="mt-4 space-y-3">
                  {form.socialLinks.map((link, index) => (
                    <div key={index} className="rounded-xl border p-4">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <label className="text-sm font-semibold">
                          Title
                          <input
                            value={link.title}
                            placeholder="Google / Facebook / Gym"
                            onChange={(e) =>
                              updateSocial(index, "title", e.target.value)
                            }
                            className="mt-1 w-full rounded-lg border px-3 py-2"
                          />
                        </label>
                        <label className="text-sm font-semibold">
                          Icon
                          <select
                            value={link.icon || "Website"}
                            onChange={(e) =>
                              updateSocial(index, "icon", e.target.value)
                            }
                            className="mt-1 w-full rounded-lg border px-3 py-2"
                          >
                            <option>Google</option>
                            <option>Facebook</option>
                            <option>Instagram</option>
                            <option>WhatsApp</option>
                            <option>Website</option>
                            <option>TikTok</option>
                            <option>Menu</option>
                            <option>Gym</option>
                            <option>YouTube</option>
                            <option>Other</option>
                          </select>
                          <span className="mt-2 flex items-center gap-2 text-xs font-bold text-slate-500">
                            <IconPreview
                              name={link.icon || "Website"}
                              image={link.customIcon}
                            />
                            Selected icon preview
                          </span>
                        </label>
                        <label className="text-sm font-semibold">
                          URL
                          <input
                            required
                            value={link.value}
                            placeholder="https://..."
                            onChange={(e) =>
                              updateSocial(index, "value", e.target.value)
                            }
                            className="mt-1 w-full rounded-lg border px-3 py-2"
                          />
                        </label>
                      </div>
                      {form.socialLinks.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSocial(index)}
                          className="mt-2 text-sm font-bold text-red-600"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addSocial}
                    className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-bold text-indigo-700"
                  >
                    + Add another handle
                  </button>
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Logo/avatar upload can be connected to your storage provider
                  next.
                </p>
              </section>
            )}
            {step === 3 && (
              <section>
                <h2 className="text-xl font-bold">
                  Step 4: Sale Audit (Optional)
                </h2>
                <label className="mt-4 block text-sm font-semibold">
                  Sale Price ($)
                  <input
                    type="number"
                    min="0"
                    value={form.salePrice}
                    onChange={(e) => update("salePrice", e.target.value)}
                    className="mt-1 w-full rounded-lg border px-3 py-2"
                  />
                </label>
                <label className="mt-3 block text-sm font-semibold">
                  Payment Notes / Receipt
                  <textarea
                    value={form.paymentNotes}
                    onChange={(e) => update("paymentNotes", e.target.value)}
                    className="mt-1 w-full rounded-lg border px-3 py-2"
                  />
                </label>
                <label className="mt-4 flex gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={form.directLink}
                    onChange={(e) => update("directLink", e.target.checked)}
                  />{" "}
                  Direct link open
                </label>
                <p className="mt-1 text-xs text-slate-500">
                  When enabled, the landing page can open the configured direct
                  link; otherwise all social links are shown.
                </p>
              </section>
            )}
            {step === 4 && (
              <section>
                <h2 className="text-xl font-bold">
                  {editingQr ? "Review & Update" : "Review & Activate"}
                </h2>
                <p className="mt-4 rounded-xl bg-slate-50 p-4">
                  {selected.length} QR code(s) selected for{" "}
                  <b>{form.businessName || "your business"}</b>.
                </p>
              </section>
            )}
            <div className="mt-6 flex justify-between">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep(step - 1)}
                className="rounded-lg border px-4 py-2 font-bold disabled:opacity-40"
              >
                Back
              </button>
              {step < 4 ? (
                <button
                  type="button"
                  disabled={step === 1 && !selected.length}
                  onClick={() => setStep(step + 1)}
                  className="rounded-lg bg-indigo-600 px-4 py-2 font-bold text-white disabled:opacity-40"
                >
                  Next
                </button>
              ) : (
                <button
                  disabled={!selected.length}
                  className="rounded-lg bg-emerald-600 px-4 py-2 font-bold text-white disabled:opacity-40"
                >
                  {editingQr ? "Update active QR" : "Activate selected QR"}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
