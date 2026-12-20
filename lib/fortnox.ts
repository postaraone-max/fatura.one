import { prisma } from "@/lib/prisma";

export async function getFortnoxToken(userId: string) {
  const conn = await prisma.fortnoxConnection.findUnique({ where: { userId } });
  if (!conn) throw new Error("Not connected to Fortnox");

  if (conn.expiresAt.getTime() - Date.now() > 60_000) return conn.accessToken;

  const basic = Buffer.from(
    `${process.env.FORTNOX_CLIENT_ID}:${process.env.FORTNOX_CLIENT_SECRET}`
  ).toString("base64");

  const res = await fetch("https://apps.fortnox.se/oauth-v1/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${basic}`,
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: conn.refreshToken,
    }),
  });
  if (!res.ok) throw new Error("Fortnox refresh failed, user must reconnect");
  const t = await res.json();

  await prisma.fortnoxConnection.update({
    where: { userId },
    data: {
      accessToken: t.access_token,
      refreshToken: t.refresh_token,
      expiresAt: new Date(Date.now() + t.expires_in * 1000),
    },
  });

  return t.access_token;
}

export async function fortnox(userId: string, path: string, init: RequestInit = {}) {
  const token = await getFortnoxToken(userId);
  return fetch(`https://api.fortnox.se/3${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
}