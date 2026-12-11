"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

function LoginForm() {
const searchParams = useSearchParams();
const rawCallback = searchParams?.get("callbackUrl") || "/dashboard";
const callbackUrl = rawCallback.startsWith("/") ? rawCallback : "/dashboard";

const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [errorMsg, setErrorMsg] = useState("");
const [loading, setLoading] = useState(false);

async function handleSubmit(e: React.FormEvent) {
e.preventDefault();
setLoading(true);
setErrorMsg("");

const res = await signIn("credentials", {
  email,
  password,
  redirect: true,
  callbackUrl,
});

if (res?.error) {
  setErrorMsg("Invalid email or password.");
  setLoading(false);
}
}

return (
<main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
  <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
    <h1 className="text-xl font-bold text-slate-900">Sign in to Fatura.one</h1>
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
        />
      </div>
      {errorMsg ? <p className="text-sm text-red-600">{errorMsg}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {loading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  </div>
</main>
);
}

export default function LoginPage() {
return (
<Suspense fallback={<div className="p-6 text-sm text-slate-600">Loading...</div>}>
  <LoginForm />
</Suspense>
);
}