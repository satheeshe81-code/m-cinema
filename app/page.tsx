import Link from "next/link";
import {prisma} from "@/lib/prisma";

const nav=["Home","News","Reviews","Videos","OTT","Box Office","Interviews","Gallery"];
export const dynamic="force-dynamic";

function StoryCard({story,label}:{story:any;label:string}){
 return <article className="story-card" key={story.id}><Link href={"/"+story.slug}>{story.featuredImage?<img className="public-story-image" src={story.featuredImage} alt={story.imageCaption||story.titleMl}/>:<div className="poster"/>}<div className="card-meta">M CINEMA · {label}</div><h3>{story.titleMl}</h3>{story.excerptMl&&<p>{story.excerptMl}</p>}</Link></article>;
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
  prisma.article.findMany({where:{...published,topPick:true},orderBy:{publishedAt:"desc"},take:4}),
  prisma.article.findMany({where:{...published,trending:true},orderBy:{publishedAt:"desc"},take:4})
 ]);
 const hero=featured||allLatest.find(x=>!x.headline&&!x.trending&&!x.topPick&&!x.breakingNews)||allLatest[0]||null;
 // Editorial placements are exclusive; flagged stories stay in their own section.
 const headlineStories=headlines;
 const topStories=topPicks.filter(x=>!x.headline&&!x.trending&&!x.breakingNews);
 const trendingStories=trending.filter(x=>!x.headline&&!x.topPick&&!x.breakingNews);
 const latest=allLatest.filter(x=>!x.headline&&!x.trending&&!x.topPick&&!x.breakingNews);
 const latestStories=latest.filter(x=>x.id!==hero?.id&&!x.homepageFeatured).slice(0,12);
 return <><div className="topline"><span><b>THE CINEMA DESK</b> &nbsp; Malayalam cinema • Industry • Entertainment</span><span>INDEPENDENT CINEMA JOURNALISM</span></div>
 <header className="masthead"><div className="brand"><div className="brandmark">M</div><div><div className="brandname">M <span>CINEMA</span></div><div className="tagline">MOVIES. STORIES. BEYOND.</div></div></div><div className="mast-right">THE WORLD OF CINEMA, IN FOCUS</div></header>
 <nav className="nav">{nav.map((n,i)=><a key={n} href={i===0?"/":"#"+n.toLowerCase().replace(" ","-")}>{n}</a>)}</nav>
 <main className="wrap">
 {breaking.length>0&&<section className="breaking-strip"><b>BREAKING</b><div>{breaking.map(x=><Link key={x.id} href={"/"+x.slug}>{x.titleMl}</Link>)}</div></section>}
 <div className="hero"><article className="hero-main">{hero?.featuredImage&&<img className="homepage-hero-image" src={hero.featuredImage} alt={hero.imageCaption||hero.titleMl}/>}<div className="hero-copy"><div className="eyebrow">{hero?(hero.homepageFeatured?"HOMEPAGE FEATURED · M CINEMA":"LATEST STORY · M CINEMA"):"THE BIG STORY · M CINEMA EXCLUSIVE"}</div><h1>{hero?<Link href={"/"+hero.slug}>{hero.titleMl}</Link>:<>Beyond the frame.<br/>Inside the world of cinema.</>}</h1><p>{hero?.excerptMl||"Stories that matter, voices that move cinema, and the films everyone will be talking about. Your premium destination for Malayalam cinema and beyond."}</p>{hero&&<Link href={"/"+hero.slug}>Read story ↗</Link>}</div></article>
 <div className="hero-side"><article className="side-story"><div><div className="eyebrow">IN FOCUS · INDUSTRY</div><h3>The people, passion and pulse behind the pictures</h3></div></article><article className="side-story"><div><div className="eyebrow">THE CONVERSATION</div><h3>Unfiltered voices from the world of films</h3></div></article></div></div>
 <StorySection title="Headlines" stories={headlineStories} label="HEADLINE" id="headlines"/>
 <StorySection title="Top Picks" stories={topStories} label="TOP PICK" id="top-picks"/>
 <StorySection title="Trending Now" stories={trendingStories} label="TRENDING" id="trending"/>
 <StorySection title="Latest Stories" stories={latestStories} label="LATEST" id="news"/>
 {latestStories.length===0&&!hero&&<p className="public-empty">New cinema stories will appear here after publication.</p>}
 <section className="video-band"><div className="section-head"><h2>Watch on M Cinema</h2><a href="#videos">ALL VIDEOS ↗</a></div><div className="video-grid"><div className="video-tile"><span>Trailers, teasers & first looks</span></div><div className="video-tile"><span>On the red carpet</span></div><div className="video-tile"><span>Behind the scenes</span></div></div></section>
 </main><footer className="footer"><div><b>M CINEMA</b><p>MOVIES. STORIES. BEYOND.</p></div><div>News · Reviews · Videos · OTT · Box Office</div><div>© 2026 M CINEMA. All rights reserved.</div></footer><div className="mobilebar">{["HOME","NEWS","VIDEOS","OTT","MORE"].map(x=><a key={x} href="/">{x}</a>)}</div></>;
}
