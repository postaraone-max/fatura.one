import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const LOCALES = ["en", "sv", "ar", "ku"] as const;

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const isRootNewInvoice = pathname === "/invoice/new";
  const matchedLocale = LOCALES.find(
    (locale) => pathname === `/${locale}/invoice/new`
  );

  if (isRootNewInvoice || matchedLocale) {
    const token = await getToken({
      req,
      secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
    });

    if (!token) {
      const targetLocale = matchedLocale || "en";
      const callbackUrl = isRootNewInvoice
        ? `/${targetLocale}/invoice/new${search || ""}`
        : `${pathname}${search || ""}`;
      const loginUrl = new URL(`/${targetLocale}/login`, req.url);
      loginUrl.searchParams.set("callbackUrl", callbackUrl);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};