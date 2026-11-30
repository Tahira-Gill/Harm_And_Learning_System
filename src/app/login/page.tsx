"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f6fb]">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="bg-gradient-to-br from-[#1B3A6B] to-[#2563a8] rounded-t-xl p-8 text-white text-center">
          <div className="text-3xl mb-2">🫀</div>
          <h1 className="text-xl font-bold">DCTS HLS Dashboard</h1>
          <p className="text-blue-200 text-sm mt-1">
            Division of Cardiothoracic Sciences
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-b-xl shadow-lg p-8">
          <h2 className="text-lg font-semibold text-[#1B3A6B] mb-6">
            Sign in to continue
          </h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#2563a8]"
                placeholder="you@siut.org.pk"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#2563a8]"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1B3A6B] hover:bg-[#2563a8] text-white rounded-lg py-2.5 font-semibold text-sm transition-colors disabled:opacity-50"
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-6">
            SIUT / DCTS Internal Portal · Restricted Access
          </p>
        </div>
      </div>
    </div>
  );
}
