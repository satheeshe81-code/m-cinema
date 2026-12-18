import Link from "next/link";
import {prisma} from "@/lib/prisma";

const nav=[["Home","/"],["News","/news"],["Reviews","/reviews"],["Videos","/videos"],["OTT","/ott"],["Box Office","/box-office"],["Interviews","/interviews"],["Gallery","/gallery"]];
export const dynamic="force-dynamic";

function StoryCard({story,label}:{story:any;label:string}){
 return <article className="story-card" key={story.id}><Link href={"/"+story.slug}>{story.featuredImage?<img className="public-story-image" src={story.imageVariants?.card||story.featuredImage} alt={story.imageCaption||story.titleMl}/>:<div className="poster"/>}<div className="card-meta">M CINEMA · {label}</div><h3>{story.titleMl}</h3>{story.excerptMl&&<p>{story.excerptMl}</p>}</Link></article>;
}
function StorySection({title,stories,label,id}:{title:string;stories:any[];label:string;id:string}){
 if(!stories.length)return null;
 return <section id={id} className="home-editorial-section"><div className="section-head"><h2>{title}</h2><a href={"#"+id}>VIEW SECTION ↗</a></div><div className="cards">{stories.map(story=><StoryCard key={story.id} story={story} label={label}/>)}</div></section>;
}
export default async function Home(){
 const published={status:"PUBLISHED" as const};
 const [featured,allLatest,headlines,breaking,topPicks,trending]=await Promise.all([
  prisma.article.findFirst({where:{...published,homepageFeatured:true},orderBy:{publishedAt:"desc"}}),
  prisma.article.findMany({where:published,orderBy:{publishedAt:"desc"},take:30}),
  prisma.article.findMany({where:{...published,headline:true},orderBy:{publishedAt:"desc"},take:4}),
  prisma.article.findMany({where:{...published,breakingNews:true},orderBy:{publishedAt:"desc"},take:5}),
  prisma.article.findMany({where:{...published,topPick:true},orderBy:[{topPickOrder:"asc"},{publishedAt:"desc"}],take:3}),
  prisma.article.findMany({where:{...published,trending:true},orderBy:[{trendingOrder:"asc"},{publishedAt:"desc"}],take:3})
 ]);
 const hero=featured||headlines[0]||allLatest.find(x=>!x.headline&&!x.trending&&!x.topPick&&!x.breakingNews)||null;
 const heroVariants=hero?.imageVariants as {hero?:string;card?:string;square?:string;social?:string}|null;
 // Editorial placements are exclusive; flagged stories stay in their own section.
 const topStories=topPicks.filter(x=>!x.headline&&!x.trending&&!x.breakingNews).slice(0,3);
 const trendingStories=trending.filter(x=>!x.headline&&!x.topPick&&!x.breakingNews);
 const latest=allLatest.filter(x=>!x.headline&&!x.trending&&!x.topPick&&!x.breakingNews);
 const latestStories=latest.filter(x=>x.id!==hero?.id&&!x.homepageFeatured).slice(0,12);
 return <><div className="topline"><span><b>THE CINEMA DESK</b> &nbsp; Malayalam cinema • Industry • Entertainment</span><span>INDEPENDENT CINEMA JOURNALISM</span></div>
 <header className="masthead"><div className="brand"><div className="brandmark">M</div><div><div className="brandname">M <span>CINEMA</span></div><div className="tagline">MOVIES. STORIES. BEYOND.</div></div></div><div className="mast-right">THE WORLD OF CINEMA, IN FOCUS</div></header>
 <nav className="nav">{nav.map(([label,href])=><Link key={href} href={href}>{label}</Link>)}</nav>
 <main className="wrap">
 {breaking.length>0&&<section className="breaking-strip"><b>BREAKING</b><div>{breaking.map(x=><Link key={x.id} href={"/"+x.slug}>{x.titleMl}</Link>)}</div></section>}
 <div className="hero"><article className="hero-main">{hero?.featuredImage&&<img className="homepage-hero-image" src={heroVariants?.hero||hero.featuredImage} alt={hero.imageCaption||hero.titleMl}/>}<div className="hero-copy"><div className="eyebrow">{hero?(hero.homepageFeatured?"HOMEPAGE FEATURED · M CINEMA":"LATEST STORY · M CINEMA"):"THE BIG STORY · M CINEMA EXCLUSIVE"}</div><h1>{hero?<Link href={"/"+hero.slug}>{hero.titleMl}</Link>:<>Beyond the frame.<br/>Inside the world of cinema.</>}</h1><p>{hero?.excerptMl||"Stories that matter, voices that move cinema, and the films everyone will be talking about. Your premium destination for Malayalam cinema and beyond."}</p>{hero&&<Link href={"/"+hero.slug}>Read story ↗</Link>}</div></article>
 <div className="hero-side">{topStories.map((story,index)=><Link className="top-pick-story" href={"/"+story.slug} key={story.id}>{story.featuredImage?<img src={(story.imageVariants as {card?:string}|null)?.card||story.featuredImage} alt={story.imageCaption||story.titleMl}/>:<div className="top-pick-placeholder"/>}<div><div className="eyebrow">TOP PICK {index+1}</div><h3>{story.titleMl}</h3><small>{story.publishedAt?new Date(story.publishedAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"M CINEMA"}</small></div></Link>)}</div></div>
 <StorySection title="Trending Now" stories={trendingStories} label="TRENDING" id="trending"/>
 <StorySection title="Latest Stories" stories={latestStories} label="LATEST" id="news"/>
 {latestStories.length===0&&!hero&&<p className="public-empty">New cinema stories will appear here after publication.</p>}
 <section className="video-band"><div className="section-head"><h2>Watch on M Cinema</h2><a href="#videos">ALL VIDEOS ↗</a></div><div className="video-grid"><div className="video-tile"><span>Trailers, teasers & first looks</span></div><div className="video-tile"><span>On the red carpet</span></div><div className="video-tile"><span>Behind the scenes</span></div></div></section>
 </main><footer className="footer"><div><b>M CINEMA</b><p>MOVIES. STORIES. BEYOND.</p></div><div>News · Reviews · Videos · OTT · Box Office</div><div>© 2026 M CINEMA. All rights reserved.</div></footer><div className="mobilebar">{[["HOME","/"],["NEWS","/news"],["VIDEOS","/videos"],["OTT","/ott"],["MORE","/gallery"]].map(([label,href])=><Link key={href} href={href}>{label}</Link>)}</div></>;
}
