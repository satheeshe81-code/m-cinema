import {NextRequest,NextResponse} from "next/server";
import {getSessionUser} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
export const dynamic="force-dynamic";
function slugify(value:string){return value.normalize("NFKD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,80)||"story";}
export async function GET(request:NextRequest){
 const user=await getSessionUser(); if(!user)return NextResponse.json({error:"Unauthorized"},{status:401});
 
 const q=request.nextUrl.searchParams.get("q")?.trim()||"",status=request.nextUrl.searchParams.get("status");
 const articles=await prisma.article.findMany({where:{...(user.role==="AUTHOR"?{authorId:user.id}:{}),...(status?{status:status as never}:{}),...(q?{OR:[{titleMl:{contains:q,mode:"insensitive"}},{titleEn:{contains:q,mode:"insensitive"}}]}:{})},orderBy:{updatedAt:"desc"},take:100,include:{author:{select:{name:true}}}});
 return NextResponse.json({articles});
}
export async function POST(request:NextRequest){
 const user=await getSessionUser(); if(!user)return NextResponse.json({error:"Unauthorized"},{status:401});

 const origin=request.headers.get("origin"); if(!origin||new URL(origin).origin!==request.nextUrl.origin)return NextResponse.json({error:"Origin rejected"},{status:403});
 try{
  const b=await request.json(); const titleMl=typeof b.titleMl==="string"?b.titleMl.trim().slice(0,240):"";
  if(!titleMl)return NextResponse.json({error:"Malayalam title is required."},{status:400});
  const base=slugify(typeof b.slug==="string"&&b.slug.trim()?b.slug:titleMl);
  let slug=base,n=1; while(await prisma.article.findUnique({where:{slug}})){slug=base+"-"+(++n);}
  const article=await prisma.article.create({data:{titleMl,titleEn:typeof b.titleEn==="string"?b.titleEn.slice(0,240):null,slug,excerptMl:typeof b.excerptMl==="string"?b.excerptMl:null,excerptEn:typeof b.excerptEn==="string"?b.excerptEn:null,featuredImage:typeof b.featuredImage==="string"?b.featuredImage:null,imageVariants:b.imageVariants&&typeof b.imageVariants==="object"?b.imageVariants:null,imageCaption:typeof b.imageCaption==="string"?b.imageCaption:null,imageCredit:typeof b.imageCredit==="string"?b.imageCredit:null,bodyMl:typeof b.bodyMl==="string"?b.bodyMl:"",bodyEn:typeof b.bodyEn==="string"?b.bodyEn:null,bodyHtml:typeof b.bodyHtml==="string"?b.bodyHtml:"",language:b.language==="en"?"en":"ml",categoryName:typeof b.categoryName==="string"?b.categoryName:null,subtitle:typeof b.subtitle==="string"?b.subtitle:null,bylineType:typeof b.bylineType==="string"?b.bylineType:null,byline:typeof b.byline==="string"?b.byline:null,tags:Array.isArray(b.tags)?b.tags.filter((x:unknown)=>typeof x==="string"):[],storyHighlights:typeof b.storyHighlights==="string"?b.storyHighlights:null,keywords:Array.isArray(b.keywords)?b.keywords.filter((x:unknown)=>typeof x==="string"):[],canonicalUrl:typeof b.canonicalUrl==="string"?b.canonicalUrl:null,noIndex:!!b.noIndex,noFollow:!!b.noFollow,homepageFeatured:!!b.homepageFeatured,headline:!!b.headline,breakingNews:!!b.breakingNews,topPick:!!b.topPick,topPickOrder:b.topPick?Math.min(3,Math.max(1,Number(b.topPickOrder)||1)):null,trending:!!b.trending,trendingOrder:b.trending?Math.min(3,Math.max(1,Number(b.trendingOrder)||1)):null,status:"DRAFT",authorId:user.id}});
  await prisma.auditLog.create({data:{action:"ARTICLE_CREATED",entityType:"ARTICLE",entityId:article.id,articleId:article.id,userId:user.id}});
  return NextResponse.json({article},{status:201});
 }catch{return NextResponse.json({error:"Could not save story."},{status:500});}
}
