import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function AdminHomePage() {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "ADMIN" && user.role !== "EDITOR") redirect("/");
  return <main className="admin-dashboard-shell">
    <header className="admin-dashboard-header">
      <div><span className="admin-auth-brand"><span>M</span> CINEMA</span><p>EDITORIAL CONTROL ROOM</p></div>
      <form action="/api/auth/logout" method="post"><button type="submit">Sign out</button></form>
    </header>
    <section className="admin-dashboard-welcome">
      <p className="admin-auth-kicker">NEWSROOM OVERVIEW</p><h1>Good to see you, {user.name}.</h1>
      <p>Signed in as {user.email} · {user.role}</p>
    </section>
    <section className="admin-dashboard-grid">
      <article><span>01</span><h2>Stories</h2><p>Drafts, submissions and published articles.</p></article>
      <article><span>02</span><h2>Review queue</h2><p>Editorial approval before publication.</p></article>
      <article><span>03</span><h2>Newsroom settings</h2><p>Manage team access and editorial preferences.</p></article>
    </section>
    <p className="admin-dashboard-note">CMS foundation is active. Article editing and approval workflows are the next build milestone.</p>
  </main>;
}
