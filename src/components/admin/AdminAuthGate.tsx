import { useEffect, useState, type ReactNode } from "react";
import { KeyRound, Lock, RefreshCw, ShieldAlert } from "lucide-react";

interface AdminAuthGateProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

export function AdminAuthGate({
  children,
  title = "גישת צוות ודלפק מורשה",
  subtitle = "הזן קוד PIN או טוקן ניהול להפעלת העמדה",
}: AdminAuthGateProps) {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [pinInput, setPinInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const checkSession = async () => {
    setChecking(true);
    try {
      const res = await fetch("/api/admin-auth", { credentials: "include" });
      const data = (await res.json()) as { authenticated?: boolean; configured?: boolean };
      setAuthenticated(Boolean(data.authenticated));
      setConfigured(data.configured !== false);
    } catch {
      setAuthenticated(false);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    void checkSession();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim() || submitting) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/admin-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ pin: pinInput.trim(), token: pinInput.trim() }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        authenticated?: boolean;
        error?: string;
      };
      if (res.ok && data.authenticated) {
        setAuthenticated(true);
        setPinInput("");
      } else {
        setErrorMsg(data.error || "קוד הגישה שגוי.");
      }
    } catch {
      setErrorMsg("תקלת תקשורת בבדיקת ההרשאה.");
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div dir="rtl" className="p-8 text-center space-y-3 text-slate-600">
        <RefreshCw className="size-6 animate-spin mx-auto text-[#f59e0b]" />
        <p className="text-sm font-bold">בודק הרשאות גישה...</p>
      </div>
    );
  }

  if (authenticated) {
    return <>{children}</>;
  }

  return (
    <div dir="rtl" className="p-6 max-w-md mx-auto space-y-5">
      <div className="rounded-3xl bg-[#0f172a] text-white p-6 border border-slate-800 shadow-2xl space-y-4">
        <div className="flex items-center gap-3">
          <span className="size-11 rounded-2xl bg-[#f59e0b]/20 text-[#f59e0b] flex items-center justify-center border border-[#f59e0b]/30">
            <Lock className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-black">{title}</h2>
            <p className="text-xs text-slate-300">{subtitle}</p>
          </div>
        </div>

        {!configured ? (
          <div className="rounded-2xl bg-amber-500/15 border border-amber-500/35 p-4 text-xs text-amber-200 space-y-1.5">
            <p className="font-bold flex items-center gap-1.5">
              <ShieldAlert className="size-4 text-[#f59e0b]" />
              <span>השרת ממתין להגדרת משתני סביבה</span>
            </p>
            <p className="text-amber-100/90 leading-relaxed">
              כדי להפעיל עמדה זו יש להגדיר ב-Vercel את המשתנים{" "}
              <code className="font-mono font-bold">ADMIN_PIN</code> או{" "}
              <code className="font-mono font-bold">ADMIN_TOKEN</code>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <label htmlFor="saban-admin-pin" className="block text-xs font-bold text-slate-300">
              קוד PIN / טוקן צוות
            </label>
            <div className="relative">
              <KeyRound className="size-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="saban-admin-pin"
                type="password"
                autoComplete="current-password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="הזן קוד גישה..."
                className="w-full h-12 pr-10 pl-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#f59e0b]"
              />
            </div>

            {errorMsg && (
              <p className="text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !pinInput.trim()}
              className="w-full h-12 rounded-xl bg-[#f59e0b] hover:bg-amber-400 disabled:opacity-50 text-[#0f172a] font-black text-sm transition-colors cursor-pointer"
            >
              {submitting ? "מאמת גישה..." : "כניסה לעמדה"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
