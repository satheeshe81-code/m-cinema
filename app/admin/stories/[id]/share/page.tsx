import {notFound,redirect} from "next/navigation";
import {getSessionUser} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
import AdminWorkspaceShell from "@/components/admin-workspace-shell";
import ArticleShareWorkspace from "@/components/article-share-workspace";
export default async function ShareArticlePage({params}:{params:Promise<{id:string}>}){const user=await getSessionUser();if(!user)redirect("/admin/login");const {id}=await params;const article=await prisma.article.findUnique({where:{id}});if(!article||article.status!=="PUBLISHED")notFound();if(user.role==="AUTHOR"&&article.authorId!==user.id)notFound();return <AdminWorkspaceShell user={user}><ArticleShareWorkspace article={{id:article.id,titleMl:article.titleMl,slug:article.slug,excerptMl:article.excerptMl,featuredImage:article.featuredImage,socialTitle:article.socialTitle,socialCaption:article.socialCaption,socialTags:article.socialTags}}/></AdminWorkspaceShell>}
