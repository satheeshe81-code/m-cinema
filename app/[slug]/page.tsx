import Link from "next/link";
import {notFound} from "next/navigation";
import {prisma} from "@/lib/prisma";
import type {Metadata} from "next";
import sanitizeHtml from "sanitize-html";

type Props={params:Promise<{slug:string}>};
const sections:Record<string,{title:string;eyebrow:string;category?:string;mode?:"all"|"videos"|"gallery";description:string}>={
 news:{title:"Cinema News",eyebrow:"LATEST UPDATES",mode:"all",description:"The latest Malayalam cinema news, announcements and industry updates."},
 reviews:{title:"Movie Reviews",eyebrow:"CRITICS' DESK",category:"Reviews",description:"Reviews and critical perspectives on the latest films."},
 interviews:{title:"Interviews",eyebrow:"IN CONVERSATION",category:"Interviews",description:"Conversations with actors, filmmakers and voices from cinema."},
 features:{title:"Features",eyebrow:"BEYOND THE HEADLINES",category:"Features",description:"In-depth stories, profiles and perspectives from the world of cinema."},
 ott:{title:"OTT",eyebrow:"STREAMING NOW",category:"OTT",description:"Streaming releases, platform updates and OTT recommendations."},
 "box-office":{title:"Box Office",eyebrow:"THE NUMBERS",category:"Box Office",description:"Box office reports, collections and cinema business updates."},
 videos:{title:"M CINEMA Videos",eyebrow:"WATCH",mode:"videos",description:"Trailers, interviews, teasers and video stories from M CINEMA."},
 gallery:{title:"Photo Gallery",eyebrow:"IN PICTURES",mode:"gallery",description:"Film stills, event photographs and visual stories."}
};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const section=sections[slug];
 if(section)return {title:section.title+" | M CINEMA",description:section.description};
 const a=await prisma.article.findFirst({where:{slug,status:"PUBLISHED"}});
 if(!a)return {title:"Story not found | M CINEMA"};
 return {title:a.seoTitle||a.titleMl,description:a.seoDescription||a.excerptMl||undefined,openGraph:{title:a.seoTitle||a.titleMl,description:a.seoDescription||a.excerptMl||undefined,images:a.featuredImage?[(a.imageVariants as {social?:string}|null)?.social||a.featuredImage]:[]},robots:{index:!a.noIndex,follow:!a.noFollow}};
}
function PublicHeader(){const nav=[["Home","/"],["News","/news"],["Reviews","/reviews"],["Videos","/videos"],["OTT","/ott"],["Box Office","/box-office"],["Interviews","/interviews"],["Gallery","/gallery"]];return <><div className="topline"><span><b>THE CINEMA DESK</b> &nbsp; Malayalam cinema • Industry • Entertainment</span><span>INDEPENDENT CINEMA JOURNALISM</span></div><header className="masthead"><Link className="brand" href="/"><div className="brandmark">M</div><div><div className="brandname">M <span>CINEMA</span></div><div className="tagline">MOVIES. STORIES. BEYOND.</div></div></Link><div className="mast-right">THE WORLD OF CINEMA, IN FOCUS</div></header><nav className="nav">{nav.map(([label,href])=><Link key={href} href={href}>{label}</Link>)}</nav></>}
function Card({a,video=false}:{a:any;video?:boolean}){return <article className="section-story-card"><Link href={"/"+a.slug} className="section-story-image">{a.featuredImage?<img src={a.imageVariants?.card||a.featuredImage} alt={a.imageCaption||a.titleMl}/>:<div className="poster"/>}{video&&<span className="section-play">▶</span>}</Link><div className="card-meta">M CINEMA · {a.categoryName||"CINEMA"}</div><h2><Link href={"/"+a.slug}>{a.titleMl}</Link></h2>{a.excerptMl&&<p>{a.excerptMl}</p>}</article>}
async function SectionPage({slug}:{slug:string}){const section=sections[slug];if(!section)return null;const all=await prisma.article.findMany({where:{status:"PUBLISHED"},orderBy:{publishedAt:"desc"},take:100});let items=all;
 if(section.mode==="videos")items=all.filter(a=>/\<(iframe|video|source)\b|youtube\.com|youtu\.be|vimeo\.com/i.test((a.bodyHtml||"")+" "+(a.bodyMl||"")));
 else if(section.mode==="gallery")items=all.filter(a=>!!a.featuredImage);
 else if(section.category)items=all.filter(a=>(a.categoryName||"").toLowerCase()===section.category!.toLowerCase());
 return <><PublicHeader/><main className="wrap section-page"><div className="section-page-heading"><p className="eyebrow">{section.eyebrow}</p><h1>{section.title}</h1><p>{section.description}</p></div>{items.length?<div className="section-story-grid">{items.map(a=><Card key={a.id} a={a} video={section.mode==="videos"}/>)}</div>:<div className="section-empty"><h2>New stories are coming soon.</h2><p>Published {section.title.toLowerCase()} will appear here.</p><Link href="/">← Back to M CINEMA home</Link></div>}</main><footer className="footer"><b>M CINEMA · MOVIES. STORIES. BEYOND.</b><Link href="/">Home</Link></footer><div className="mobilebar">{[["HOME","/"],["NEWS","/news"],["VIDEOS","/videos"],["OTT","/ott"],["MORE","/gallery"]].map(([x,u])=><Link key={u} href={u}>{x}</Link>)}</div></>;
}
export default async function ArticlePage({params}:Props){const {slug}=await params;if(sections[slug])return <SectionPage slug={slug}/>;const a=await prisma.article.findFirst({where:{slug,status:"PUBLISHED"},include:{author:{select:{name:true}}}});if(!a)notFound();return <><PublicHeader/><main className="article-public"><Link href="/" className="article-back">← M CINEMA Home</Link><p className="eyebrow">M CINEMA / {a.categoryName||"NEWS"}</p><h1>{a.titleMl}</h1>{a.titleEn&&<h2>{a.titleEn}</h2>}{a.excerptMl&&<p className="article-excerpt">{a.excerptMl}</p>}{a.featuredImage&&<figure><img src={(a.imageVariants as {hero?:string}|null)?.hero||a.featuredImage} alt={a.imageCaption||a.titleMl}/>{(a.imageCaption||a.imageCredit)&&<figcaption>{a.imageCaption}{a.imageCredit&&<span> · {a.imageCredit}</span>}</figcaption>}</figure>}<div className="article-byline">By {a.byline||a.author.name} · {a.publishedAt?.toLocaleDateString("en-IN",{dateStyle:"long"})}</div><article className="article-body" dangerouslySetInnerHTML={{__html:sanitizeHtml(a.bodyHtml||a.bodyMl.replace(/\n/g,"<br/>"))}}/></main><footer className="footer"><b>M CINEMA · MOVIES. STORIES. BEYOND.</b><Link href="/">Home</Link></footer><div className="mobilebar">{[["HOME","/"],["NEWS","/news"],["VIDEOS","/videos"],["OTT","/ott"],["MORE","/gallery"]].map(([x,u])=><Link key={u} href={u}>{x}</Link>)}</div></>}
