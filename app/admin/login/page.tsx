import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AdminLoginForm from "@/components/admin-login-form";

export const metadata: Metadata = { title: "Admin Login | M CINEMA", robots: { index: false, follow: false } };
export default async function AdminLoginPage() {
  if (await getSessionUser()) redirect("/admin");
  return <main className="admin-auth-shell"><section className="admin-auth-card">
    <div className="admin-auth-brand"><span>M</span> CINEMA</div>
    <p className="admin-auth-kicker">EDITORIAL CONTROL ROOM</p>
    <h1>Welcome back.</h1>
    <p className="admin-auth-description">Sign in to manage stories, reviews and the M CINEMA newsroom.</p>
    <AdminLoginForm />
    <p className="admin-auth-foot">Authorised team members only.</p>
  </section></main>;
}
