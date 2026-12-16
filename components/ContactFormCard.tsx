"use client";

import React, { useState } from "react";

export default function ContactFormCard() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");

    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.append("access_key", process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "");
    formData.append("subject", "New message from Fatura.one");

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setStatus("sent");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900">Contact Us</h3>
      <p className="mt-1 text-sm text-slate-600">
        Have a question about Fatura.one? Send us a message directly.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />

        <div>
          <label className="block text-xs font-medium text-slate-700">Your Email</label>
          <input
            type="email"
            name="email"
            required
            placeholder="you@company.com"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">Message</label>
          <textarea
            name="message"
            required
            rows={3}
            placeholder="How can we help?"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {status === "sending" ? "Sending..." : "Send Message"}
        </button>

        {status === "sent" && (
          <p className="text-xs font-medium text-emerald-600">
            Message sent. We will reply to your email shortly.
          </p>
        )}
        {status === "error" && (
          <p className="text-xs font-medium text-red-600">
            Could not send message. Please try again.
          </p>
        )}
      </form>
    </div>
  );
}