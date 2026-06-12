"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
  useEffect,
} from "react";

/* ---------- Toasts ---------- */
type Toast = { id: number; msg: string; kind: "ok" | "err" };
const ToastCtx = createContext<(msg: string, kind?: "ok" | "err") => void>(
  () => {}
);
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((msg: string, kind: "ok" | "err" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`anim-toast px-4 py-3 rounded-xl text-sm font-medium shadow-2xl border ${
              t.kind === "ok"
                ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-200"
                : "bg-rose-500/15 border-rose-400/40 text-rose-200"
            }`}
          >
            {t.kind === "ok" ? "✓ " : "⚠ "}
            {t.msg}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Modal ---------- */
export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", h);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  // h-dvh: dynamic viewport height — se micsoreaza automat cand tastatura apare pe mobil
  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm sm:flex sm:items-center sm:justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="anim-pop card flex flex-col overflow-hidden
          w-full h-[100dvh] max-h-[100dvh] sm:h-auto sm:max-h-[88dvh]
          sm:max-w-md sm:rounded-2xl sm:m-0
          rounded-t-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header fix sus */}
        <div className="relative shrink-0 flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-700/40 bg-slate-950/60">
          <span className="sm:hidden w-8 h-1 bg-slate-500 rounded-full absolute left-1/2 -translate-x-1/2 top-1.5" />
          <h3 className="text-lg font-bold gradient-text pt-2 sm:pt-0">{title}</h3>
          <button
            onClick={onClose}
            className="btn w-10 h-10 rounded-full bg-slate-700/60 text-slate-300 hover:text-white text-lg shrink-0 pt-2 sm:pt-0"
            aria-label="Închide"
          >
            ✕
          </button>
        </div>
        {/* Continut scrollabil — pb-10 asigura ca butonul de jos e accesibil */}
        <div className="px-5 pt-4 pb-10 overflow-y-auto flex-1 overscroll-contain" style={{ WebkitOverflowScrolling: "touch" as any }}>
          {children}
        </div>
      </div>
    </div>
  );
}

/* ---------- Inputs ---------- */
export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block mb-3">
      <span className="text-xs font-medium text-slate-400 mb-1 block">
        {label}
      </span>
      {children}
    </label>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      // text-base (16px) previne zoom-ul automat pe iOS
      className={`glass-input w-full rounded-lg px-3.5 py-3.5 text-base text-white placeholder:text-slate-500 ${
        props.className ?? ""
      }`}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`glass-input w-full rounded-lg px-3 py-3 text-base text-white ${
        props.className ?? ""
      }`}
    />
  );
}

export function Btn({
  children,
  onClick,
  variant = "primary",
  className = "",
  type = "button",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger" | "ok";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const v = {
    primary:
      "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/20",
    ok: "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20",
    ghost: "bg-slate-700/50 text-slate-200 border border-slate-600/40",
    danger: "bg-rose-500/15 text-rose-300 border border-rose-400/30",
  }[variant];
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`btn rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed ${v} ${className}`}
    >
      {children}
    </button>
  );
}

export function Progress({
  value,
  color = "#818cf8",
}: {
  value: number;
  color?: string;
}) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div className="h-2.5 w-full rounded-full bg-slate-700/50 overflow-hidden">
      <div
        className="bar-grow h-full rounded-full transition-all duration-700"
        style={{
          width: `${pct}%`,
          background: `linear-gradient(90deg, ${color}, ${color}cc)`,
        }}
      />
    </div>
  );
}
