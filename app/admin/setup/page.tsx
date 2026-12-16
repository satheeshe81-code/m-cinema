import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import AdminSetupForm from "@/components/admin-setup-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Initial Admin Setup | M CINEMA", robots: { index: false, follow: false } };

export default async function AdminSetupPage() {
  const count = await prisma.user.count({ where: { role: "ADMIN" } });
  if (count > 0) redirect("/admin/login");

  return <main className="admin-auth-shell"><section className="admin-auth-card">
    <div className="admin-auth-brand"><span>M</span> CINEMA</div>
    <p className="admin-auth-kicker">ONE-TIME ADMINISTRATOR SETUP</p>
    <h1>Create your admin account.</h1>
    <p className="admin-auth-description">This setup is available only before the first administrator account is created. Keep your setup secret private.</p>
    <AdminSetupForm />
    <p className="admin-auth-foot">After setup, remove the setup secret from Vercel.</p>
  </section></main>;
}
