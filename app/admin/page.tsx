export const dynamic="force-dynamic";
import Link from "next/link";
import {redirect} from "next/navigation";
import {getSessionUser} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
import AdminWorkspaceShell from "@/components/admin-workspace-shell";
export default async function AdminHomePage(){
 const user=await getSessionUser();if(!user)redirect("/admin/login");if(user.role!=="ADMIN"&&user.role!=="EDITOR")redirect("/");
 const [total,drafts,review,published]=await Promise.all([prisma.article.count().catch(()=>0),prisma.article.count({where:{status:"DRAFT"}}).catch(()=>0),prisma.article.count({where:{status:"IN_REVIEW"}}).catch(()=>0),prisma.article.count({where:{status:"PUBLISHED"}}).catch(()=>0)]);
 const cards=[["01","Stories","Create, edit and manage cinema stories.","/admin/stories"],["02","Review queue","Review submissions before publication.","/admin/review"],["03","Newsroom settings","Manage team access and editorial preferences.","/admin/settings"]];
 return <AdminWorkspaceShell user={user}><div className="mcms-page-heading"><div><p className="mcms-kicker">NEWSROOM OVERVIEW</p><h1>Editorial dashboard</h1><p>Manage the M CINEMA newsroom from one place.</p></div><Link className="mcms-primary" href="/admin/stories/new">＋ New story</Link></div><section className="mcms-stat-grid">{[["Total stories",total],["Drafts",drafts],["In review",review],["Published",published]].map(([label,value])=><article className="mcms-stat" key={label}><span>{label}</span><b>{value}</b></article>)}</section><section className="mcms-dashboard-grid">{cards.map(([n,title,desc,href])=><Link href={href} className="mcms-dashboard-card" key={href}><span>{n}</span><h2>{title}</h2><p>{desc}</p><b>Open section ↗</b></Link>)}</section><section className="mcms-panel mcms-next"><div><p className="mcms-kicker">EDITORIAL WORKFLOW</p><h2>Human approval remains mandatory</h2><p>Every AI-assisted or submitted story must be reviewed by an editor before it can be published.</p></div><Link href="/admin/review">Open review queue →</Link></section></AdminWorkspaceShell>;
}