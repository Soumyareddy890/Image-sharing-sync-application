import { useState } from "react";
import type { User } from "../types";
import { apiLogin, apiRegister } from "../services/api";

interface Props {
  onAuth: (user: User) => void;
}

export default function AuthPage({ onAuth }: Props) {
  const [view, setView] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) { setError("All fields are required."); return; }
    if (view === "register" && !name.trim()) { setError("Please enter your name."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("Enter a valid email address."); return; }

    setLoading(true);
    try {
      const user = view === "login"
        ? await apiLogin(email.trim(), password)
        : await apiRegister(name.trim(), email.trim(), password);
      onAuth(user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function switchView(v: "login" | "register") {
    setView(v);
    setError("");
  }

  return (
    <div className="min-h-screen flex" style={{ background: "#0d0f14" }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 w-[46%]"
        style={{ background: "#161920", borderRight: "1px solid #2a2f3a" }}>
        <Logo />

        <div className="space-y-6">
          <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "2.5rem",
            lineHeight: 1.1, color: "#f0f2f5" }}>
            Share moments.<br />
            <em style={{ color: "#e8673c" }}>Stay in sync.</em>
          </h2>
          <p style={{ color: "#8b91a0", lineHeight: 1.75, fontSize: "0.9375rem", maxWidth: 340 }}>
            Upload photos from your mobile app and watch them appear on the web —
            instantly, via Socket.IO, without a refresh.
          </p>

          {/* Architecture note */}
          <div className="rounded-xl p-4 space-y-2"
            style={{ background: "#1e2229", border: "1px solid #2a2f3a" }}>
            <p style={{ color: "#555d6e", fontSize: "0.7rem", fontFamily: "'DM Mono', monospace",
              textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
              Tech Stack
            </p>
            {[
              ["Web", "React + Vite"],
              ["Mobile", "React Native"],
              ["Backend", "Node.js + Express"],
              ["Database", "MongoDB / PostgreSQL"],
              ["Realtime", "Socket.IO"],
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between text-xs">
                <span style={{ color: "#555d6e", fontFamily: "'DM Mono', monospace" }}>{label}</span>
                <span style={{ color: "#8b91a0" }}>{val}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {[
            { icon: "⚡", t: "Real-time sync", s: "New mobile uploads appear instantly via Socket.IO" },
            { icon: "🔒", t: "Owner-only delete", s: "You can only delete images you uploaded" },
            { icon: "✅", t: "File validation", s: "Type + size checked before any upload" },
          ].map(f => (
            <div key={f.t} className="flex items-start gap-3">
              <span style={{ fontSize: "1rem", marginTop: 1 }}>{f.icon}</span>
              <div>
                <div style={{ color: "#f0f2f5", fontSize: "0.8125rem", fontWeight: 500 }}>{f.t}</div>
                <div style={{ color: "#555d6e", fontSize: "0.75rem", marginTop: 1 }}>{f.s}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex flex-col justify-center items-center flex-1 p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-10"><Logo /></div>

          <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1.875rem",
            color: "#f0f2f5", marginBottom: "0.375rem" }}>
            {view === "login" ? "Welcome back" : "Create account"}
          </h1>
          <p style={{ color: "#8b91a0", marginBottom: "1.75rem", fontSize: "0.9375rem" }}>
            {view === "login"
              ? "Sign in to access your gallery."
              : "Join to start uploading and sharing."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {view === "register" && (
              <Field label="Full Name" value={name} onChange={setName}
                placeholder="Priya Sharma" type="text" disabled={loading} />
            )}
            <Field label="Email" value={email} onChange={setEmail}
              placeholder="you@example.com" type="email" disabled={loading} />
            <Field label="Password" value={password} onChange={setPassword}
              placeholder="6+ characters" type="password" disabled={loading} />

            {error && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm"
                style={{ background: "rgba(232,92,92,0.1)", color: "#e85c5c",
                  border: "1px solid rgba(232,92,92,0.25)" }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2"
              style={{
                background: loading ? "#2a2f3a" : "#e8673c",
                color: loading ? "#555d6e" : "#fff",
                cursor: loading ? "not-allowed" : "pointer",
                fontSize: "0.9375rem",
              }}>
              {loading ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/25 border-t-white"
                    style={{ animation: "spin 0.7s linear infinite" }} />
                  Please wait…
                </>
              ) : view === "login" ? "Sign in" : "Create account"}
            </button>
          </form>

          <p className="mt-5 text-center" style={{ color: "#8b91a0", fontSize: "0.875rem" }}>
            {view === "login" ? (
              <>No account?{" "}
                <button onClick={() => switchView("register")}
                  style={{ color: "#e8673c", cursor: "pointer" }}>Register</button>
              </>
            ) : (
              <>Already registered?{" "}
                <button onClick={() => switchView("login")}
                  style={{ color: "#e8673c", cursor: "pointer" }}>Sign in</button>
              </>
            )}
          </p>

          {/* Demo hint */}
          <div className="mt-8 p-3 rounded-xl" style={{ background: "#161920", border: "1px solid #2a2f3a" }}>
            <p style={{ color: "#555d6e", fontSize: "0.75rem", fontFamily: "'DM Mono', monospace",
              textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>
              Demo credentials
            </p>
            <p style={{ color: "#8b91a0", fontSize: "0.8125rem" }}>
              priya@example.com · demo1234
            </p>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-md flex items-center justify-center" style={{ background: "#e8673c" }}>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M2 12L6 7L9 10L12 6L14 12H2Z" fill="white" />
          <circle cx="11" cy="4" r="1.5" fill="white" />
        </svg>
      </div>
      <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, color: "#f0f2f5",
        fontSize: "1.125rem", letterSpacing: "-0.02em" }}>
        Aperture
      </span>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type, disabled }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder: string; type: string; disabled?: boolean;
}) {
  return (
    <div>
      <label style={{ display: "block", color: "#8b91a0", fontSize: "0.8125rem",
        marginBottom: 6, fontWeight: 500 }}>
        {label}
      </label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} disabled={disabled}
        className="w-full px-4 py-3 rounded-xl"
        style={{ background: "#161920", border: "1px solid #2a2f3a", color: "#f0f2f5",
          fontSize: "0.9375rem", opacity: disabled ? 0.6 : 1 }}
        onFocus={e => { if (!disabled) e.target.style.borderColor = "#e8673c"; }}
        onBlur={e => (e.target.style.borderColor = "#2a2f3a")} />
    </div>
  );
}
