"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) { setError(result.error || "Sign in failed."); return; }
      router.replace("/admin"); router.refresh();
    } catch { setError("Unable to connect. Please try again."); }
    finally { setLoading(false); }
  }

  return <form onSubmit={submit} className="admin-login-form">
    <label htmlFor="email">Email address</label>
    <input id="email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} />
    <label htmlFor="password">Password</label>
    <input id="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
    {error ? <p className="admin-login-error" role="alert">{error}</p> : null}
    <button type="submit" disabled={loading}>{loading ? "Signing in…" : "Sign in securely"}</button>
  </form>;
}
