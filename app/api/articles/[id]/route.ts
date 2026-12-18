import {NextRequest,NextResponse} from "next/server";
import {getSessionUser} from "@/lib/auth";import {prisma} from "@/lib/prisma";
export const dynamic="force-dynamic";
type Ctx={params:Promise<{id:string}>};
export async function GET(_r:NextRequest,{params}:Ctx){const user=await getSessionUser();if(!user)return NextResponse.json({error:"Unauthorized"},{status:401});const {id}=await params;const article=await prisma.article.findUnique({where:{id},include:{author:{select:{name:true}},reviewer:{select:{name:true}}}});if(!article)return NextResponse.json({error:"Not found"},{status:404});if(user.role==="AUTHOR"&&article.authorId!==user.id)return NextResponse.json({error:"Forbidden"},{status:403});return NextResponse.json({article});}
export async function PATCH(request:NextRequest,{params}:Ctx){
 const user=await getSessionUser();if(!user)return NextResponse.json({error:"Unauthorized"},{status:401});
 const origin=request.headers.get("origin");if(!origin||new URL(origin).origin!==request.nextUrl.origin)return NextResponse.json({error:"Origin rejected"},{status:403});
 const {id}=await params;const current=await prisma.article.findUnique({where:{id}});if(!current)return NextResponse.json({error:"Not found"},{status:404});if(user.role==="AUTHOR"&&current.authorId!==user.id)return NextResponse.json({error:"Forbidden"},{status:403});
 try{const b=await request.json();const data:Record<string,unknown>={};
 for(const k of ["titleMl","titleEn","excerptMl","excerptEn","bodyMl","bodyEn","featuredImage","imageCaption","imageCredit","seoTitle","seoDescription","bodyHtml","language","categoryName","subtitle","bylineType","byline","storyHighlights","canonicalUrl","socialTitle","socialCaption"]){if(k in b)data[k]=typeof b[k]==="string"?b[k]:null;}
 for(const k of ["noIndex","noFollow","homepageFeatured","headline","breakingNews","topPick","trending"]){if(k in b)data[k]=!!b[k];} if("topPickOrder" in b)data.topPickOrder=b.topPick?Math.min(3,Math.max(1,Number(b.topPickOrder)||1)):null; if("trendingOrder" in b)data.trendingOrder=b.trending?Math.min(3,Math.max(1,Number(b.trendingOrder)||1)):null; if(Array.isArray(b.tags))data.tags=b.tags.filter((x:unknown)=>typeof x==="string"); if(Array.isArray(b.socialTags))data.socialTags=b.socialTags.filter((x:unknown)=>typeof x==="string");if(Array.isArray(b.keywords))data.keywords=b.keywords.filter((x:unknown)=>typeof x==="string");
 if(typeof b.slug==="string"&&b.slug.trim()){const slug=b.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-|-$/g,"").slice(0,90);if(slug){const exists=await prisma.article.findFirst({where:{slug,id:{not:id}}});if(exists)return NextResponse.json({error:"This URL slug is already in use."},{status:409});data.slug=slug;}}
 let action="ARTICLE_UPDATED";
 if(b.submitForReview===true){if(current.status==="PUBLISHED")return NextResponse.json({error:"Published stories cannot be submitted for review."},{status:409});data.status="IN_REVIEW";action="SUBMITTED_FOR_REVIEW";}
 if(typeof b.reviewAction==="string"){
  if(user.role==="AUTHOR")return NextResponse.json({error:"Only editors can review stories."},{status:403});
  if(b.reviewAction==="publish" && user.role!=="ADMIN")return NextResponse.json({error:"Only admins can publish stories."},{status:403});
  if(b.reviewAction==="publish" && current.status==="ARCHIVED")return NextResponse.json({error:"Archived stories cannot be published. Restore the story first."},{status:409});
  if(b.reviewAction!=="publish" && (b.reviewAction.startsWith("schedule:") ? !["DRAFT","APPROVED","IN_REVIEW"].includes(current.status) : current.status!=="IN_REVIEW"))return NextResponse.json({error:"This story is not in a publishable review state."},{status:409});
  if(b.reviewAction==="approve"){data.status="APPROVED";data.reviewerId=user.id;action="ARTICLE_APPROVED";}
  else if(b.reviewAction==="reject"){data.status="REJECTED";data.reviewerId=user.id;action="ARTICLE_REJECTED";}
  else if(b.reviewAction==="return"){data.status="DRAFT";data.reviewerId=user.id;action="ARTICLE_RETURNED";}
  else if(b.reviewAction==="publish"){if(user.role!=="ADMIN")return NextResponse.json({error:"Only admins can publish."},{status:403});data.status="PUBLISHED";data.reviewerId=user.id;data.publishedAt=new Date();action="ARTICLE_PUBLISHED";} else if(typeof b.reviewAction==="string"&&b.reviewAction.startsWith("schedule:")){if(user.role!=="ADMIN")return NextResponse.json({error:"Only admins can schedule publication."},{status:403});const dt=new Date(b.reviewAction.slice(9));if(Number.isNaN(dt.getTime())||dt.getTime()<=Date.now())return NextResponse.json({error:"Choose a future publish time."},{status:400});data.status="SCHEDULED";data.scheduledAt=dt;action="ARTICLE_SCHEDULED";}
  else return NextResponse.json({error:"Invalid review action."},{status:400});
 }
 const article=await prisma.article.update({where:{id},data:data as never});
 await prisma.auditLog.create({data:{action,entityType:"ARTICLE",entityId:id,articleId:id,userId:user.id}});
 return NextResponse.json({article});
 }catch{return NextResponse.json({error:"Could not update story."},{status:500});}
}