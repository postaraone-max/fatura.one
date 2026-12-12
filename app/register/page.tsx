"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function RegisterRedirectInner() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const plan = searchParams?.get("plan");
    const target = plan ? `/signup?plan=${encodeURIComponent(plan)}` : "/signup";
    window.location.replace(target);
  }, [searchParams]);

  return null;
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterRedirectInner />
    </Suspense>
  );
}