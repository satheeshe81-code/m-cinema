"use client";
import {useEffect,useRef,useState} from "react";

type Variant={hero:string;card:string;square:string;social:string};
const formats=[{key:"hero",label:"Hero",w:1600,h:900},{key:"card",label:"Card",w:800,h:450},{key:"square",label:"Square",w:1080,h:1080},{key:"social",label:"Social",w:1200,h:630} ] as const;
export default function ImageCropManager({src,onClose,onSaved}:{src:string;onClose:()=>void;onSaved:(v:Variant)=>void}){
 const imgRef=useRef<HTMLImageElement>(null);
 const [zoom,setZoom]=useState(1);const [x,setX]=useState(50);const [y,setY]=useState(50);
 const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 const [active,setActive]=useState<keyof Variant>("hero");
 useEffect(()=>{setZoom(1);setX(50);setY(50);},[src]);
 async function save(){
  const img=imgRef.current;if(!img||!img.naturalWidth)return;
  setBusy(true);setError("");
  try{
   const result={} as Variant;
   for(const f of formats){
    const canvas=document.createElement("canvas");canvas.width=f.w;canvas.height=f.h;
    const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Could not create image crop.");
    const scale=Math.max(f.w/img.naturalWidth,f.h/img.naturalHeight)*zoom;
    const sw=f.w/scale,sh=f.h/scale;
    const sx=Math.max(0,Math.min(img.naturalWidth-sw,(img.naturalWidth-sw)*x/100));
    const sy=Math.max(0,Math.min(img.naturalHeight-sh,(img.naturalHeight-sh)*y/100));
    ctx.drawImage(img,sx,sy,sw,sh,0,0,f.w,f.h);
    const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("Image processing failed.")),"image/webp",.88));
    const fd=new FormData();fd.append("file",blob,"mcinema-"+f.key+".webp");
    const response=await fetch("/api/media/upload",{method:"POST",body:fd});const data=await response.json();
    if(!response.ok)throw new Error(data.error||"Crop upload failed.");result[f.key]=data.url;
   }
   onSaved(result);
  }catch(e){setError(e instanceof Error?e.message:"Could not save image crops.");}
  finally{setBusy(false);}
 }
 return <div className="mc-crop-backdrop"><section className="mc-crop-modal">
  <header><div><h3>Crop Hero Image</h3><p>Choose the focal point. The same original image will be cropped into four formats.</p></div><button type="button" onClick={onClose} aria-label="Close">×</button></header>
  <div className="mc-crop-preview" onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setX(Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)));setY(Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100)));}}>
   <img ref={imgRef} crossOrigin="anonymous" src={src} alt="Crop preview" style={{width:"100%",height:"100%",objectFit:"cover",objectPosition:x+"% "+y+"%",transform:"scale("+zoom+")"}}/>
   <span className="mc-focal-point" style={{left:x+"%",top:y+"%"}}/>
  </div>
  <div className="mc-crop-controls"><label>Zoom <input type="range" min="1" max="3" step=".05" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/><b>{zoom.toFixed(2)}×</b><button type="button" onClick={()=>{setZoom(1);setX(50);setY(50);}}>Reset</button></label>
   <label>Horizontal <input type="range" min="0" max="100" value={x} onChange={e=>setX(Number(e.target.value))}/><b>{Math.round(x)}%</b></label>
   <label>Vertical <input type="range" min="0" max="100" value={y} onChange={e=>setY(Number(e.target.value))}/><b>{Math.round(y)}%</b></label>
  </div>
  <div className="mc-crop-variants">{formats.map(f=><button type="button" key={f.key} className={active===f.key?"active":""} onClick={()=>setActive(f.key)}><span style={{aspectRatio:f.w+"/"+f.h}}><img src={src} alt="" style={{objectPosition:x+"% "+y+"%",transform:"scale("+zoom+")"}}/></span><b>{f.label} / {f.w}×{f.h}</b></button>)}</div>
  {error&&<p className="mc-crop-error">{error}</p>}
  <footer><button type="button" disabled={busy} onClick={onClose}>Cancel</button><button type="button" disabled={busy} onClick={()=>void save()}>{busy?"Saving crops…":"Save Crop"}</button></footer>
 </section></div>;
}
