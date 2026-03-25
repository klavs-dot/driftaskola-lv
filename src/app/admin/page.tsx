"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Lock, Delete, ArrowRight } from "lucide-react";

export default function AdminLogin() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const router = useRouter();

  const maxDigits = 6;

  const handleDigit = useCallback(
    (digit: string) => {
      if (pin.length >= maxDigits) return;
      setError("");
      setPin((prev) => prev + digit);
    },
    [pin]
  );

  const handleDelete = useCallback(() => {
    setPin((prev) => prev.slice(0, -1));
    setError("");
  }, []);

  const handleSubmit = useCallback(async () => {
    if (pin.length < 4) {
      setError("Ievadiet PIN kodu");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });

      if (res.ok) {
        router.push("/admin/dashboard");
      } else {
        setError("Nepareizs PIN kods");
        setShake(true);
        setTimeout(() => setShake(false), 600);
        setPin("");
      }
    } catch {
      setError("Savienojuma kļūda");
    } finally {
      setLoading(false);
    }
  }, [pin, router]);

  const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", ""];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#050508] via-[#0a0a0f] to-[#050508] flex items-center justify-center p-4">
      {/* Background decorations */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 mb-6 shadow-lg shadow-orange-500/30">
            <Lock className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Admin panelis</h1>
          <p className="text-gray-400">Ievadiet PIN kodu, lai turpinātu</p>
        </div>

        {/* PIN Display */}
        <div
          className={`flex justify-center gap-3 mb-8 ${
            shake ? "animate-shake" : ""
          }`}
        >
          {Array.from({ length: maxDigits }).map((_, i) => (
            <div
              key={i}
              className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center transition-all duration-200 ${
                i < pin.length
                  ? "border-orange-500 bg-orange-500/10"
                  : "border-gray-700 bg-white/5"
              }`}
            >
              {i < pin.length && (
                <div className="w-3 h-3 rounded-full bg-orange-500 animate-scale-in" />
              )}
            </div>
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <div className="text-center mb-4">
            <p className="text-red-400 text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Number Pad */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {digits.map((digit, i) => {
            if (digit === "" && i === 9) {
              // Empty bottom-left
              return <div key={i} />;
            }
            if (digit === "" && i === 11) {
              // Delete button bottom-right
              return (
                <button
                  key={i}
                  onClick={handleDelete}
                  className="h-16 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/30 transition-all duration-200 active:scale-95"
                >
                  <Delete className="w-6 h-6" />
                </button>
              );
            }
            return (
              <button
                key={i}
                onClick={() => handleDigit(digit)}
                className="h-16 rounded-xl bg-white/5 border border-white/10 text-2xl font-semibold text-white hover:bg-orange-500/10 hover:border-orange-500/30 hover:text-orange-400 transition-all duration-200 active:scale-95 active:bg-orange-500/20"
              >
                {digit}
              </button>
            );
          })}
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={loading || pin.length < 4}
          className="w-full h-14 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-lg flex items-center justify-center gap-2 hover:from-orange-600 hover:to-orange-700 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] shadow-lg shadow-orange-500/20"
        >
          {loading ? (
            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              Ieiet
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>

        {/* Back Link */}
        <div className="text-center mt-8">
          <a
            href="/"
            className="text-gray-500 hover:text-gray-300 text-sm transition-colors"
          >
            ← Atpakaļ uz mājaslapu
          </a>
        </div>
      </div>

      {/* Shake animation */}
      <style jsx>{`
        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          10%,
          30%,
          50%,
          70%,
          90% {
            transform: translateX(-8px);
          }
          20%,
          40%,
          60%,
          80% {
            transform: translateX(8px);
          }
        }
        .animate-shake {
          animation: shake 0.6s ease-in-out;
        }
      `}</style>
    </div>
  );
}
