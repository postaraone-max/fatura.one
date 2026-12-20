import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const p = new URL(req.url).searchParams;
  const code = p.get("code");
  const state = p.get("state");
  const saved = req.cookies.get("fortnox_state")?.value;

  const fail = (reason: string, detail?: unknown) => {
    console.error("[Fortnox Callback FAIL]", reason, detail ?? "");
    return NextResponse.redirect(new URL(`/dashboard/settings?fortnox=error&reason=${encodeURIComponent(reason)}`, req.url));
  };

  if (p.get("error")) return fail("fortnox_error", p.get("error_description") || p.get("error"));
  if (!code) return fail("missing_code");
  if (!state || state !== saved) return fail("state_mismatch", { state, saved });

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.redirect(new URL("/login", req.url));

  const basic = Buffer.from(
    `${process.env.FORTNOX_CLIENT_ID}:${process.env.FORTNOX_CLIENT_SECRET}`
  ).toString("base64");

  const tokenRes = await fetch("https://apps.fortnox.se/oauth-v1/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${basic}`,
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: process.env.FORTNOX_REDIRECT_URI!,
    }),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    return fail("token_exchange_failed", { status: tokenRes.status, body: errText });
  }

  const t = await tokenRes.json();

  await prisma.fortnoxConnection.upsert({
    where: { userId: session.user.id },
    update: {
      accessToken: t.access_token,
      refreshToken: t.refresh_token,
      expiresAt: new Date(Date.now() + t.expires_in * 1000),
    },
    create: {
      userId: session.user.id,
      accessToken: t.access_token,
      refreshToken: t.refresh_token,
      expiresAt: new Date(Date.now() + t.expires_in * 1000),
    },
  });

  console.log("[Fortnox Callback OK] Saved connection for user:", session.user.id);
  const res = NextResponse.redirect(new URL("/dashboard/settings?fortnox=connected", req.url));
  res.cookies.delete("fortnox_state");
  return res;
}