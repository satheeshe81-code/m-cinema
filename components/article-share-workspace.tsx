"use client";
import {useState} from "react";
type Article={id:string;titleMl:string;slug:string;excerptMl:string|null;featuredImage:string|null;socialTitle:string|null;socialCaption:string|null;socialTags:string[]};
export default function ArticleShareWorkspace({article}:{article:Article}){
 const [title,setTitle]=useState(article.socialTitle||article.titleMl);
 const [caption,setCaption]=useState(article.socialCaption||article.excerptMl||"");
 const [tags,setTags]=useState((article.socialTags||[]).join(", "));
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
 const url=typeof window!=="undefined"?window.location.origin+"/"+article.slug:"";
 const postText=[title,caption,tags].filter(Boolean).join("\n\n")+"\n\n"+url;
 async function save(){setBusy(true);setMessage("Saving…");try{const r=await fetch("/api/articles/"+article.id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({socialTitle:title,socialCaption:caption,socialTags:tags.split(",").map(x=>x.trim()).filter(Boolean)})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not save social copy");setMessage("Social copy saved.");}catch(e){setMessage(e instanceof Error?e.message:"Save failed");}finally{setBusy(false);}}
 async function copy(){await navigator.clipboard.writeText(postText);setMessage("Post text copied.");}
 const channel=process.env.NEXT_PUBLIC_M_CINEMA_WHATSAPP_CHANNEL_URL||"";
 return <div className="mcms-share-workspace">
 <div className="mcms-page-heading"><div><p className="mcms-kicker">M CINEMA / SOCIAL PUBLISHING</p><h1>Share Published Article</h1><p>{article.titleMl}</p></div><a href="/admin/stories">Back to Articles</a></div>
 <section className="mcms-panel"><label className="mcms-field"><span>SOCIAL TITLE</span><input value={title} onChange={e=>setTitle(e.target.value)}/></label><label className="mcms-field"><span>CAPTION / TEXT</span><textarea rows={5} value={caption} onChange={e=>setCaption(e.target.value)}/></label><label className="mcms-field"><span>TAGS</span><input value={tags} onChange={e=>setTags(e.target.value)} placeholder="Malayalam cinema, M Cinema, Film news"/></label><button className="mcms-primary" disabled={busy} onClick={()=>void save()}>Save Social Copy</button><span>{message}</span></section>
 <section className="mcms-panel mcms-whatsapp-panel"><h2>WhatsApp Channel Post</h2><p>Prepare the post here, then publish it manually in the M CINEMA WhatsApp Channel. A featured image is required.</p>{article.featuredImage&&<img src={article.featuredImage} alt={article.titleMl}/>}<div className="mcms-share-preview">{postText}</div><div className="mcms-share-actions"><button onClick={()=>void copy()}>Copy Post Text</button><a href={"https://wa.me/?text="+encodeURIComponent(postText)} target="_blank" rel="noreferrer">Open WhatsApp</a>{channel?<a href={channel} target="_blank" rel="noreferrer">Open M CINEMA Channel</a>:<span className="mcms-muted">Add the M CINEMA Channel URL to enable direct channel access.</span>}</div><small>Manual final step: open the channel, attach the image shown above, paste the copied text, and post.</small></section>
 <section className="mcms-panel"><h2>Share this page</h2><p>{url}</p><div className="mcms-share-actions"><a target="_blank" rel="noreferrer" href={"https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(url)}>Facebook</a><a target="_blank" rel="noreferrer" href={"https://wa.me/?text="+encodeURIComponent(url)}>WhatsApp Share</a><a target="_blank" rel="noreferrer" href={"https://twitter.com/intent/tweet?url="+encodeURIComponent(url)}>X</a><a target="_blank" rel="noreferrer" href={"https://www.instagram.com/"}>Instagram</a><button onClick={()=>{void navigator.clipboard.writeText(url);setMessage("Article link copied.");}}>Copy Link</button></div></section>
 </div>;
}
