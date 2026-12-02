"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";

export default function AdminLogin() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    if (loading || typeof password !== "string" || !password) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (response.ok) {
        router.replace("/admin/dashboard");
        return;
      }

      if (response.status === 401) {
        setError("Nepareiza parole.");
        return;
      }

      setError("Administratora pieteikšanās pašlaik nav pieejama.");
    } catch {
      setError("Savienojuma kļūda. Mēģiniet vēlreiz.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#050508] via-[#0a0a0f] to-[#050508] flex items-center justify-center p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 mb-6 shadow-lg shadow-orange-500/30">
            <Lock className="w-10 h-10 text-white" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold text-white">Admin panelis</h1>
        </div>

        <form method="post" action="/api/auth" onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="admin-password" className="block text-white font-medium mb-2">
              Administratora parole
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              onChange={() => setError("")}
              required
              disabled={loading}
              aria-describedby={error ? "admin-login-error" : undefined}
              className="w-full h-14 rounded-xl bg-white/5 border border-white/10 px-4 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            {error && (
              <p id="admin-login-error" role="alert" className="mt-2 text-red-400 text-sm">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-14 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-lg flex items-center justify-center gap-2 hover:from-orange-600 hover:to-orange-700 focus-visible:outline-2 focus-visible:outline-orange-400 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? "Pieslēdzas…" : "Ieiet"}
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </form>

        <div className="mt-8 text-center">
          <Link href="/" className="text-gray-400 hover:text-gray-200 transition-colors text-sm">
            ← Atpakaļ uz mājaslapu
          </Link>
        </div>
      </div>
    </main>
  );
}
