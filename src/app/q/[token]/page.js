"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Dumbbell,
  ExternalLink,
  Globe2,
  Link2,
  LoaderCircle,
  MessageCircle,
  Phone,
  QrCode,
  UtensilsCrossed,
} from "lucide-react";

const socialStyles = {
  Google: "border-slate-200 bg-white text-slate-900",
  Facebook: "border-blue-100 bg-blue-50 text-blue-700",
  Instagram: "border-pink-100 bg-pink-50 text-pink-700",
  WhatsApp: "border-emerald-100 bg-emerald-50 text-emerald-700",
  Website: "border-sky-100 bg-sky-50 text-sky-700",
  TikTok: "border-violet-100 bg-violet-50 text-slate-950",
  Menu: "border-orange-100 bg-orange-50 text-orange-700",
  Gym: "border-emerald-100 bg-emerald-50 text-emerald-700",
  YouTube: "border-red-100 bg-red-50 text-red-700",
  Other: "border-indigo-100 bg-indigo-50 text-indigo-700",
};

function SocialIcon({ name, image }) {
  const common = { "aria-hidden": true, className: "h-6 w-6 shrink-0" };
  if (image)
    return (
      <span
        aria-hidden="true"
        className="h-6 w-6 shrink-0 rounded-md bg-contain bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${image})` }}
      />
    );
  if (name === "Google")
    return (
      <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA5FBMVEVHcEz9SlD/TkL/RUH/RUD/RkP4gyr/SUX/Rj//SE3/Yjb/UDn/Szz9TFb/Yi7/WTT8TVn/cyf/Zi7/iRz/fSL/lRb/SEjeuwX/qQ7/nhP/tgv9TFX6yQj/wwn/zAffugr8zgb+zwnzzQb4ywkvhv82qo79zgQek+ApjurzzAPlywIvhv0qifjRyQEth/y5yAKnxwAoivaMxQUak94fj+hzxAtawxdawhgLpa4OncYVltc8wCobvFIMuWgHqp0KorWaxQEnvz4bvUwPumUNumQMumgIr4wIqaIRvFoNu2MKtnRJwh6BPIl6AAAATHRSTlMAWZDK7P8Orf//Gv///+b/5P7////4dor///8qmP/9K0j/tu7/DeYwRP//HWr/rv///v/b///+HMT///+XTvD/5f//yGzw///////mXfQ9oAAAAWBJREFUeAF0z1UCgCAQRdEZ7O7u/W9STPr93oMCcENi2Y5jWwRBM9fz7zl0QeCFcidRHLMeJAkRj6dZdom/0+Uu62FRlpcQQILsfFVfIrqE/wPWoWleEXstYutdgO9dP9wi++/VCt0dx0dwL5u4DvNyiaFywbB1WS6ymfp+rJSMM5g2H7fYjOCsi5wOIAiCKNhRnG1bazv/fG7erFW/VcNezFEsKWVVZk2bOVi0BVuawE9GbcGOJrxoD3DEZD5ZtAcLdsX9vvWSW/ZM5g+H7JnHhFMcsI+CPpwXVOGSBsT8+Xy9VX5qfQerC77yDP94rEvB8/VCscO4z1f49+db8D9BFJEQ6N64/0hyqhVV03hxIo7+eMNLhmnZimLLjut6msCKZ3qhR+wN0/f9IAjD0PV4kV3rW/QoXF5sC4+KcEAShMkWzBeQ+QaFLX5rKrOWzcQjsHbUgCJbThA4lmwXVv8BPaBVEHC66TMAAAAASUVORK5CYII=" />
    );
  if (name === "Facebook")
    return (
      <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAcCAMAAABF0y+mAAAAXVBMVEVHcEwHZv8HaP8IZ/8IZ/8IZv8IaP8IZ/8HZv8Haf8IZ/8IaP8IZ/8AXv8AV/8AYv+SqP/P1//m6//e5f9wlP////+tvP9jiv82c/8IZ/8Iaf+fsf////////8AW/+wrobhAAAAH3RSTlMAM4bC6v1h7v8Z3UL///////7/////////wRiFwenBhp/Z0gAAAOhJREFUeAFtk0UWwzAMBWWHFHOZe/9bBn9Nr7Mdg5AiQjZt17WNFFTTDxwZ+kKNigvUmJw2XGF0dByx1jlnPTPDjiYqDofj8XQ4L9bsL6vozpedq13/3eJk4G+XXPIac8zBHUs5EIl48Q4Tws3ziiAZ5f7j3Vq7O5b0iOGE1Z0cRxpqS3mwSbbU4VHndukW8GwHiQ/BzUO2KceIw7MIqJBHyIZk/WwKSv6KcD/frlsqt/P5joBELJ+3iNZD8YDC/82zz1pWS5U1u5bmmY1JLdMQmVoaOIxmIdVYDXWUxVAD8Xp/FvnN1mEG0f0e5ixC4ikAAAAASUVORK5CYII=" />
    );
  if (name === "Instagram")
    return (
      <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAcCAMAAABF0y+mAAABcVBMVEVHcEx3GPlwGPx1FvyDC/OWBumqA+K+AeDQANvVAs7rDa7jAtfoAMflAriKGP2ZCvunAvLEG/TgV9/oZt72G8nxB8nxALCKHPymGf7Pg/H86vf////zds79AcD9ALT3DZ30t+j63fP1st31quT8AKf8AJn98/jaO973Lr38AIvAAOz8Drn4V7370PHiGe34E6n7HZv9AHv5wOP1Wpr8D5H9AGz9GYX6q8r2YKL5dZP3tMT8D2/8KW31Y5f9AV/9Inn+G17+KFf3v879J0f+MUf5g2v3wbr9Nyz6RUP9Ml/9Qxr+SjX7zcr6Gkb8AEL+UQ/9Wiv98uT70rD8XQT8ZxD9ZCr40sP4Tn/9cAz+egj9ciX1km/1X1L9O0j4nD7+hAT9hRb8fh34unb9jQT3jZX73a78dwX+mwL6ymPzoZD8YSf9qAD+sQD7wBL8zEn5tV79jwb+uAD+vgH+wwD+LHP8owX+ygD6Olj7rQz+twf8UjMSMf5jAAAAe3RSTlMAW9L////////FW///2P///////////8b/////////xf///////////////////////////v/////////////////////////////////////////////////////////////////F////W////f//2f///9fY/9hbxcXA5ZvtAAACBUlEQVR4AUTPRaLkNhSF4f9IV3Kp/JjfCzMzM8xCG8lWMs9SsoIkTdNmZubiKtvqduMnZl0BkgCBEI+zhiBwD5f0ZA3wQj1Eu1YiMZQADyAA9SRXgpCEaGXcODFKoq/NEXRHXYmnshMak0xdGC/PiO1Mi1rTbA0LyM/BOOWyuISrHyLPTRoKZDaBndvoQrezQA/IWlBe6DXCsOdgong+bdCLyzW5F3VzpY7TckLH4ESRlvsbNlj2V4DNu3klk/Ed8HUvYlVKwa4NSmedWzNX1dbUcxlzsJMgxNppsywKv6l5M9YJZtizxOfObknxVOkVaAblle1BB0JNssXaJhA05tlKMOrcIXcMSOBc8IBvqzbQZC8SjIfMwxxz0iLnn0vQS+cx7ye0nPcPT7qPBmk2my7b4A0XlmiNzEMDQfD53vLF6sigLHLGMyzBCMzaawXf/HcAPqpmvqbDq5dGlQVjlexMYvqD0C3P+iVOccGBM0L1+d6uYozzRc6TbvA3/cI0r7g4dgoKy/SCee+akH32ltf38muG0kzR+PUfPl+DHq1in3jnSp8ZtjAxgz+u7OUJfb51cmk0Tqf158QwgcQUmM5zy9+tqnr9+nCf+3seU4hFCKHsptStxoEQg4fPhp7dP1dB8u6+LFzjqOq6afof/IWH/38O40irXXZ1g2+q99K9TWBgAACS27uoe/IOhgAAAABJRU5ErkJggg==" />
    );
  if (name === "TikTok")
    return (
      <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAcCAMAAABF0y+mAAAAw1BMVEUAAAAAAAAFT1IAQUNBub6u5eexxcpyQ0wIAABaxsv5////9/nGj5oyAAD////84eeEYmvm4uN4f4A5P0MAFBXx+vu019khAAD60tr37vDlmqpXAAsALzAKc3gpo6hjpqr/6O3idYqcbHTSrLP6iJ9rABOc5Ofi+vvJYnXLbn8/AAI9HyWWIDhRz9TH9PffY3oDAAC99vjhSGe7KEenACiF4+f/1961PVaB09bFkZswjJGwuLr//f7xqbYYHh/9tsTiL1Yh8R0/AAAAAXRSTlP+GuMHfQAAANJJREFUeAG90kUCg1AMBNDiPtTd3d2V+5+quMOS2b6vSXI5IjnZIElSyUgzLMcnoSBKspKMUPMpiEKxVE5EVKr5WgTLBkr1BtBsBbHd6fZKOvYHw1F9PAkgSU9njXlNx8Vyxa2XfmxvtoC0M1GH/d6P3QPU8fFkY/Ar7Q0ag3ONIOKQvOB60i0WqSnUG6FnI6rzMJbvkB76zo5+wk0JIf8EGq9ndzN7f9bRrlQBcTYTcT22iAh+X9Ib7/dPm8Q1u5Zvfpq7c4uIQ56otVrLjEYzJX+4mxcG80U+CwAAAABJRU5ErkJggg==" />
    );
  if (name === "WhatsApp")
    return (
      <span className="relative flex h-6 w-6 items-center justify-center">
        <MessageCircle className="absolute h-6 w-6 fill-[#25D366] text-[#25D366]" />
        <Phone className="relative h-3 w-3 text-white" />
      </span>
    );
  if (name === "YouTube")
    return (
      <span className="flex h-6 w-7 items-center justify-center rounded-md bg-[#FF0000] text-white">
        <span className="ml-0.5 h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-white" />
      </span>
    );
  if (name === "Menu") return <UtensilsCrossed {...common} />;
  if (name === "Gym") return <Dumbbell {...common} />;
  if (name === "Website") return <Globe2 {...common} />;
  return <Link2 {...common} />;
}

function getSocialIconName(link) {
  const selected = String(link.icon || "").toLowerCase();
  const title = String(link.title || "").toLowerCase();
  const iconNames = {
    google: "Google",
    facebook: "Facebook",
    instagram: "Instagram",
    whatsapp: "WhatsApp",
    website: "Website",
    tiktok: "TikTok",
    menu: "Menu",
    gym: "Gym",
    youtube: "YouTube",
  };
  if (iconNames[selected]) return iconNames[selected];
  const match = Object.keys(iconNames).find((name) => title.includes(name));
  return match ? iconNames[match] : "Other";
}

function getInitials(name) {
  return String(name || "QR")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function PublicQrPage({ params }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [copied, setCopied] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState([]);

  useEffect(() => {
    Promise.resolve(params)
      .then(({ token }) => fetch(`/api/public/qr/${token}`))
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok)
          throw new Error(
            result.status === "NOT_FOUND"
              ? "QR code not found"
              : "Unable to check this QR code",
          );
        if (result.status !== "ACTIVE") {
          setData(result);
          return;
        }
        if (result.directLink && result.socialLinks?.[0]?.value) {
          const firstLink = result.socialLinks[0].value.trim();
          window.location.replace(
            /^https?:\/\//i.test(firstLink)
              ? firstLink
              : `https://${firstLink}`,
          );
          return;
        }
        setData(result);
      })
      .catch((reason) => setError(reason.message));
  }, [params]);

  useEffect(() => {
    if (!data?.businessName) return;
    const googleLink = (data.socialLinks || []).find((link) => getSocialIconName(link) === "Google");
    if (!googleLink) return;
    fetch("/api/review/generate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ businessName: data.businessName, category: data.category, location: data.location }) })
      .then((response) => response.ok ? response.json() : null)
      .then((result) => { if (result?.suggestions?.length) setAiSuggestions(result.suggestions); });
  }, [data]);

  if (!data && !error)
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <LoaderCircle className="animate-spin" />
      </main>
    );
  if (error)
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-center">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
          <QrCode className="mx-auto mb-5 text-indigo-600" size={48} />
          <h1 className="text-2xl font-black text-slate-900">
            QR code not found
          </h1>
          <p className="mt-2 text-slate-500">
            Please check the QR URL and try again.
          </p>
        </div>
      </main>
    );
  if (data && data.status !== "ACTIVE")
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-center">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
          <QrCode className="mx-auto mb-5 text-indigo-600" size={48} />
          <h1 className="text-2xl font-black text-slate-900">
            QR code is inactive
          </h1>
          <p className="mt-2 text-slate-500">
            This QR code is not active yet. Please contact the administrator to
            activate it.
          </p>
          {data.contactAdmin && (
            <div className="mt-5 rounded-xl bg-indigo-50 p-4 text-left">
              <p className="font-bold text-indigo-900">Contact Admin</p>
              <p className="mt-1 text-sm text-slate-600">
                {data.contactAdmin.name}
              </p>
              <a
                className="mt-1 block text-sm font-bold text-indigo-700"
                href={`mailto:${data.contactAdmin.email}`}
              >
                {data.contactAdmin.email}
              </a>
              {data.contactAdmin.phone && (
                <a
                  className="mt-1 block text-sm font-bold text-indigo-700"
                  href={`tel:${data.contactAdmin.phone}`}
                >
                  {data.contactAdmin.phone}
                </a>
              )}
            </div>
          )}
          <Link
            href="/"
            className="mt-6 inline-block rounded-xl border border-indigo-200 px-4 py-3 font-bold text-indigo-700"
          >
            Go to login
          </Link>
        </div>
      </main>
    );

  const links = data.socialLinks || [];
  const googleLink = links.find((link) => getSocialIconName(link) === "Google");
  const category = String(data.category || "business").toLowerCase();
  const locationText = data.location ? ` in ${data.location}` : "";
  const suggestions = category.includes("restaurant") || category.includes("cafe") || category.includes("food")
    ? [`Had a wonderful experience at ${data.businessName}${locationText}. The food was delicious, the service was friendly, and the atmosphere was lovely.`, `Great food and welcoming service at ${data.businessName}${locationText}. I would happily recommend this place.`]
    : category.includes("cloth") || category.includes("fashion") || category.includes("boutique")
      ? [`Shopping at ${data.businessName}${locationText} was a great experience. The collection was stylish and the staff was helpful.`, `Excellent quality and friendly service at ${data.businessName}${locationText}. I found exactly what I was looking for.`]
      : category.includes("salon") || category.includes("beauty") || category.includes("spa")
        ? [`I had a relaxing experience at ${data.businessName}${locationText}. The service was professional and the staff was very welcoming.`, `Very happy with the service at ${data.businessName}${locationText}. Clean, friendly, and highly recommended.`]
        : [`I had a great experience at ${data.businessName}${locationText}. The service was friendly and professional, and I would happily recommend it to others.`, `Excellent service at ${data.businessName}${locationText}. The team was helpful and welcoming. I would definitely visit again.`];
  const reviewDraft = reviewText || aiSuggestions[0] || suggestions[0];

  async function copyReview() {
    try {
      await navigator.clipboard.writeText(reviewDraft);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  function openGoogleReview() {
    const value = googleLink?.value?.trim();
    if (!value) return;
    window.open(/^https?:\/\//i.test(value) ? value : `https://${value}`, "_blank", "noopener,noreferrer");
  }

  return (
    <main className="min-h-screen bg-[#f4f0e8] px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-xl">
        <section className="overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_70px_rgba(45,35,20,0.14)]">
          <header className="relative overflow-hidden bg-[#f8f4ec] px-6 pb-7 pt-10 text-center sm:px-10">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-amber-100/70" />
            <div className="absolute -left-20 top-28 h-36 w-36 rounded-full bg-rose-100/60" />
            <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-full border-[7px] border-white bg-gradient-to-br from-indigo-500 via-fuchsia-500 to-amber-400 text-3xl font-black text-white shadow-lg">
              {getInitials(data.businessName)}
            </div>
            <h1 className="relative mt-5 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              {data.businessName}
            </h1>
            {data.contactPerson && (
              <p className="relative mt-2 text-sm font-semibold uppercase tracking-[0.22em] text-slate-500">
                {data.contactPerson}
              </p>
            )}
            <div className="relative mt-6 flex justify-center gap-4">
              {links.slice(0, 6).map((link) => {
                const iconName = getSocialIconName(link);
                return (
                  <a
                    key={link._id || link.value}
                    href={link.value}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={link.title}
                    className="flex h-11 w-11 items-center justify-center rounded-full transition hover:-translate-y-1 shadow-md"
                  >
                    <SocialIcon name={iconName} image={link.customIcon} />
                  </a>
                );
              })}
            </div>
          </header>
          <div className="space-y-4 px-5 py-6 sm:px-8">
            {googleLink && (
              <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-amber-700">
                  Share your experience
                </p>
                <h2 className="mt-1 text-xl font-black text-slate-950">
                  Leave us a Google review
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Edit this suggestion if needed, copy it, then open Google to post it yourself.
                </p>
                <textarea
                  value={reviewText || aiSuggestions[0] || reviewDraft}
                  onChange={(event) => setReviewText(event.target.value)}
                  rows={4}
                  className="mt-4 w-full resize-none rounded-xl border border-amber-200 bg-white p-3 text-sm text-slate-800 outline-none ring-amber-400 focus:ring-2"
                  aria-label="Suggested Google review"
                />
                <p className="mt-2 text-xs font-semibold text-slate-500">Other suggestion: {aiSuggestions[1] || suggestions[1]}</p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={copyReview}
                    className="rounded-xl border border-amber-300 bg-white px-4 py-3 text-sm font-bold text-amber-800 transition hover:bg-amber-100"
                  >
                    {copied ? "Copied!" : "Copy review"}
                  </button>
                  <button
                    type="button"
                    onClick={openGoogleReview}
                    className="flex-1 rounded-xl bg-amber-500 px-4 py-3 text-sm font-black text-white shadow-sm transition hover:bg-amber-600"
                  >
                    Open Google Review
                  </button>
                </div>
              </section>
            )}
            {data.phone && (
              <a
                href={`tel:${data.phone}`}
                className="flex items-center gap-4 rounded-2xl bg-slate-950 px-5 py-4 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                  <Phone size={21} />
                </span>
                <span className="flex-1">
                  <small className="block text-xs font-medium uppercase tracking-widest text-white/60">
                    Call us
                  </small>
                  {data.phone}
                </span>
                <ExternalLink size={18} />
              </a>
            )}
            {links.map((link) => {
              const iconName = getSocialIconName(link);
              return (
                <a
                  key={link._id || link.value}
                  href={link.value}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg"
                >
                  <span
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${socialStyles[iconName] || socialStyles.Other}`}
                  >
                    <SocialIcon name={iconName} image={link.customIcon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-base text-slate-950">
                      {link.title}
                    </b>
                    <small className="mt-1 block truncate text-xs font-medium text-slate-400">
                      Tap to open this link
                    </small>
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-slate-500 transition group-hover:bg-slate-950 group-hover:text-white">
                    ›
                  </span>
                </a>
              );
            })}
          </div>
        </section>
        <p className="py-5 text-center text-xs font-bold uppercase tracking-[0.25em] text-slate-400">
          Powered by{" "}
          <a
            href="htts://axentralabs.in"
            target="_blank"
            className="text-orange-600"
          >
            Tably || Axentralabs
          </a>
        </p>
      </div>
    </main>
  );
}
