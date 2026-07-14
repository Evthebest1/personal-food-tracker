"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(json.error ?? "Incorrect password. Try again.");
      return;
    }

    router.replace("/");
    router.refresh();
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[radial-gradient(circle_at_top,var(--color-coral-soft),var(--background)_60%)] px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-[2rem] bg-white p-8 shadow-sm"
      >
        <h1 className="font-display mb-6 text-center text-3xl font-semibold text-coral">
          Food Tracker
        </h1>
        <input
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full rounded-full border border-neutral-200 px-4 py-3 text-center text-lg outline-none focus:border-coral"
        />
        {error && (
          <p className="mt-3 text-center text-sm text-red-500">{error}</p>
        )}
        <button
          type="submit"
          disabled={loading || password.length === 0}
          className="font-display mt-4 w-full rounded-full bg-coral py-3 text-lg font-semibold text-white transition-transform active:scale-95 disabled:opacity-40"
        >
          {loading ? "Checking…" : "Enter"}
        </button>
      </form>
    </main>
  );
}
