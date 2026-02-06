"use client";

// Login page using Google authentication.
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  return (
    <div className="min-h-screen bg-slate-950">
      <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-6 px-6 text-center">
        <h1 className="text-3xl font-semibold text-slate-100">
          Bitte mit Google einloggen
        </h1>
        <p className="text-sm text-slate-400">
          Nach dem Login kannst du Games hinzufügen und Preise verfolgen.
        </p>
        <button
          type="button"
          onClick={login}
          className="rounded-full bg-blue-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-400"
        >
          Mit Google einloggen
        </button>
      </main>
    </div>
  );
}
