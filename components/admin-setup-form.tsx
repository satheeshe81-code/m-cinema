"use client";
import { FormEvent, useState } from "react";

export default function AdminSetupForm() {
  const [setupSecret, setSetupSecret] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }
    setLoading(true);
    try {
      const response = await fetch("/api/auth/setup", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ setupSecret, name, email, password }),
      });
      const result = await response.json();
      if (!response.ok) { setError(result.error || "Setup failed."); return; }
      setMessage("Administrator account created. Remove ADMIN_SETUP_SECRET from Vercel Preview Environment Variables, then sign in.");
      setSetupSecret(""); setPassword(""); setConfirmPassword("");
    } catch { setError("Unable to connect. Please try again."); }
    finally { setLoading(false); }
  }

  return <form onSubmit={submit} className="admin-login-form">
    <label htmlFor="setup-secret">Setup authorization secret</label>
    <input id="setup-secret" type="password" autoComplete="off" required value={setupSecret} onChange={e => setSetupSecret(e.target.value)} />
    <label htmlFor="admin-name">Full name</label>
    <input id="admin-name" autoComplete="name" required maxLength={100} value={name} onChange={e => setName(e.target.value)} />
    <label htmlFor="admin-email">Admin email</label>
    <input id="admin-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
    <label htmlFor="admin-password">Password (minimum 14 characters)</label>
    <input id="admin-password" type="password" autoComplete="new-password" minLength={14} required value={password} onChange={e => setPassword(e.target.value)} />
    <label htmlFor="admin-confirm-password">Confirm password</label>
    <input id="admin-confirm-password" type="password" autoComplete="new-password" minLength={14} required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
    {error ? <p className="admin-login-error" role="alert">{error}</p> : null}
    {message ? <p className="admin-setup-success" role="status">{message}</p> : null}
    <button type="submit" disabled={loading}>{loading ? "Creating administrator…" : "Create first administrator"}</button>
  </form>;
}
