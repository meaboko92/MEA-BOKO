import React,{useCallback,useEffect,useState} from "react";
import {supabase} from "./lib/supabase.js";

const BUCKET="social-media-library";
const MAX_BYTES=100*1024*1024;
const ALLOWED=new Set(["image/jpeg","image/png","image/webp","image/gif","video/mp4","video/webm","video/quicktime"]);

export default function MEAGRAMMediaLibrary(){
 const [user,setUser]=useState(null);
 const [assets,setAssets]=useState([]);
 const [urls,setUrls]=useState({});
 const [file,setFile]=useState(null);
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState("Sign in to use your private media library.");
 const load=useCallback(async()=>{
  const {data:{user:current},error:authError}=await supabase.auth.getUser();
  if(authError||!current){setUser(null);setAssets([]);setUrls({});return;}
  setUser(current);
  const {data,error}=await supabase.from("social_media_assets").select("id,object_path,original_name,mime_type,byte_size,asset_kind,created_at").eq("owner_id",current.id).order("created_at",{ascending:false}).limit(60);
  if(error){setNotice("Media library is not ready. Apply the MEA GRAM media-library migration first.");return;}
  setAssets(data||[]);
  const entries=await Promise.all((data||[]).map(async asset=>{
   const {data:signed}=await supabase.storage.from(BUCKET).createSignedUrl(asset.object_path,900);
   return [asset.id,signed?.signedUrl||""];
  }));
  setUrls(Object.fromEntries(entries));
 },[]);
 useEffect(()=>{load();},[load]);
 async function upload(e){
  e.preventDefault();
  if(!user){setNotice("Sign in with your MEA BOKO account before uploading.");return;}
  if(!file)return;
  if(!ALLOWED.has(file.type)){setNotice("Supported files: JPG, PNG, WEBP, GIF, MP4, WEBM and MOV.");return;}
  if(file.size>MAX_BYTES){setNotice("File exceeds the 100 MB limit.");return;}
  setBusy(true);setNotice("Uploading privately…");
  const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
  const path=user.id+"/"+crypto.randomUUID()+"-"+safeName;
  const {error:uploadError}=await supabase.storage.from(BUCKET).upload(path,file,{contentType:file.type,upsert:false});
  if(uploadError){setBusy(false);setNotice("Upload failed: "+uploadError.message);return;}
  const {error:rowError}=await supabase.from("social_media_assets").insert({owner_id:user.id,object_path:path,original_name:file.name,mime_type:file.type,byte_size:file.size,asset_kind:file.type.startsWith("video/")?"video":"image"});
  if(rowError){
   await supabase.storage.from(BUCKET).remove([path]);
   setBusy(false);setNotice("Could not save media details: "+rowError.message);return;
  }
  setFile(null);e.target.reset();await load();setBusy(false);setNotice("Media uploaded to your private library.");
 }
 async function remove(asset){
  if(!window.confirm("Delete this media file from your private library?"))return;
  setBusy(true);
  const {error}=await supabase.storage.from(BUCKET).remove([asset.object_path]);
  if(!error)await supabase.from("social_media_assets").delete().eq("id",asset.id).eq("owner_id",user.id);
  setBusy(false);setNotice(error?"Could not delete file: "+error.message:"Media file deleted.");await load();
 }
 const formatSize=n=>n<1024*1024?Math.round(n/1024)+" KB":(n/1024/1024).toFixed(1)+" MB";
 return <section className="mg-section mg-library" id="mg-library">
  <div className="mg-heading"><div><p className="mg-kicker">PRIVATE CREATOR STORAGE</p><h2>My media library</h2></div><span>{assets.length} files</span></div>
  <p className="mg-intro">Upload and organize your own photos and videos. Files are stored privately in Supabase Storage; previews use short-lived signed links.</p>
  {!user?<div className="mg-library-empty">Sign in to your MEA BOKO account in the Social Media Department, then return here to upload and manage your media.</div>:<form className="mg-upload" onSubmit={upload}>
   <input aria-label="Choose photo or video" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" onChange={e=>setFile(e.target.files?.[0]||null)}/>
   <button className="mg-primary" disabled={!file||busy}>{busy?"Please wait…":"Upload to private library"}</button>
   <small>Maximum 100 MB per file. Supported: JPG, PNG, WEBP, GIF, MP4, WEBM, MOV.</small>
  </form>}
  <div className="mg-library-grid">{assets.map(asset=><article className="mg-asset" key={asset.id}>
   <div className="mg-asset-preview">{urls[asset.id]?(asset.asset_kind==="video"?<video src={urls[asset.id]} controls preload="metadata"/>:<img src={urls[asset.id]} alt={asset.original_name}/>):<span>Preview unavailable</span>}</div>
   <div className="mg-asset-info"><strong title={asset.original_name}>{asset.original_name}</strong><small>{asset.asset_kind.toUpperCase()} · {formatSize(asset.byte_size)}</small><button type="button" className="mg-delete" disabled={busy||!user} onClick={()=>remove(asset)}>Delete</button></div>
  </article>)}</div>
  {!assets.length&&user&&<div className="mg-library-empty">Your private media library is empty. Upload your first image or video.</div>}
  <p className="mg-footnote" role="status">{notice}</p>
 </section>;
}
