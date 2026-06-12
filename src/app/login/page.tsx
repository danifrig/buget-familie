"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pass.trim()) return;
    setLoading(true); setErr("");
    try {
      const r = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pass }),
      });
      if (r.ok) {
        router.push("/");
      } else {
        setErr("Parola nu e corectă.");
      }
    } catch {
      setErr("Eroare. Încearcă din nou.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b1020] px-4">
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-pink-600/15 blur-3xl" />
      </div>
      <form
        onSubmit={submit}
        className="anim-pop card p-6 w-full max-w-sm space-y-4"
      >
        <div className="text-center">
          <div className="text-4xl mb-2">💜</div>
          <h1 className="text-xl font-bold gradient-text">Bugetul Nostru</h1>
          <p className="text-xs text-slate-400 mt-1">Dani & Diana</p>
        </div>
        <input
          type="password"
          autoFocus
          value={pass}
          onChange={(e) => setPass(e.target.value)}
          placeholder="Parola de acces"
          className="glass-input w-full rounded-lg px-4 py-3.5 text-base text-white placeholder:text-slate-500 text-center"
        />
        {err && (
          <p className="text-xs text-center text-rose-300 bg-rose-500/10 rounded-lg py-2">
            {err}
          </p>
        )}
        <button
          type="submit"
          disabled={loading || !pass.trim()}
          className="btn w-full rounded-lg py-3.5 text-base font-bold bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/20 disabled:opacity-40"
        >
          {loading ? "Se verifică..." : "Intră"}
        </button>
        <p className="text-[10px] text-slate-600 text-center">
          Doar voi doi aveți acces.
        </p>
      </form>
    </div>
  );
}
