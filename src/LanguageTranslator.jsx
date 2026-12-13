import React, { useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./language-translator.css";

const LANGUAGES = [
 ["auto","Detect language"],["en","English"],["om","Afaan Oromo"],["am","Amharic"],["ar","Arabic"],["fr","French"],["es","Spanish"],["sw","Swahili"],["so","Somali"],["ti","Tigrinya"],["zh","Chinese"],["hi","Hindi"],["pt","Portuguese"],["de","German"],["it","Italian"],["tr","Turkish"],["ru","Russian"],["ja","Japanese"]
];
export default function LanguageTranslator({onBack}) {
 const [source,setSource]=useState("auto"),[target,setTarget]=useState("en");
 const [input,setInput]=useState(""),[output,setOutput]=useState("");
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 async function translate(e){
  e.preventDefault();setError("");setOutput("");
  if(!input.trim())return setError("Enter text to translate.");
  if(input.length>5000)return setError("Please keep each translation under 5,000 characters.");
  if(source===target)return setError("Choose two different languages.");
  setBusy(true);
  try{
   const {data,error:invokeError}=await supabase.functions.invoke("mea-boko-translator",{body:{text:input.trim(),source_language:source,target_language:target}});
   if(invokeError)throw invokeError;
   if(!data?.translation)throw new Error(data?.error||"The translator returned no result.");
   setOutput(data.translation);
  }catch(err){setError(err?.message||"Translation is temporarily unavailable.");}
  finally{setBusy(false);}
 }
 function swap(){if(source==="auto")return;setSource(target);setTarget(source);setInput(output);setOutput("");}
 async function copy(){try{await navigator.clipboard.writeText(output);}catch{setError("Copy is not available in this browser.");}}
 return <div className="lt-shell">
  <header className="lt-header"><button onClick={onBack}>← MEA BOKO</button><div className="lt-brand"><b>MB</b><span>MEA BOKO<small>SUPER AI · LANGUAGE DEPARTMENT</small></span></div><span className="lt-label">TRANSLATOR AI</span></header>
  <main className="lt-main">
   <p className="lt-eyebrow">COMMUNICATION WITHOUT BORDERS</p><h1>Language <em>Translator AI</em></h1>
   <p className="lt-intro">Translate messages and business communication across languages, coordinated by MEA BOKO SUPER AI.</p>
   <form onSubmit={translate} className="lt-card">
    <div className="lt-language-row"><label>From<select value={source} onChange={e=>setSource(e.target.value)}>{LANGUAGES.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><button type="button" className="lt-swap" onClick={swap} disabled={source==="auto"||!output}>⇄ Swap</button><label>To<select value={target} onChange={e=>setTarget(e.target.value)}>{LANGUAGES.filter(([v])=>v!=="auto").map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div>
    <label className="lt-text-label">Text to translate<textarea value={input} onChange={e=>setInput(e.target.value)} maxLength={5000} rows={7} placeholder="Type or paste your text here…"/></label>
    <div className="lt-meta"><span>{input.length}/5,000 characters</span><button type="button" onClick={()=>{setInput("");setOutput("");setError("");}}>Clear</button></div>
    <button className="lt-submit" disabled={busy||!input.trim()}>{busy?"Translating…":"✦ Translate with MEA BOKO AI"}</button>
    {error&&<p className="lt-error" role="alert">{error}</p>}
    {output&&<section className="lt-result"><div className="lt-result-head"><strong>Translation</strong><button type="button" onClick={copy}>Copy translation</button></div><p>{output}</p></section>}
   </form>
   <section className="lt-features"><article><b>01 · Text translation</b><p>Messages, emails and business communication.</p></article><article><b>02 · Language detection</b><p>Automatically identify the source language.</p></article><article><b>03 · Global languages</b><p>Start with Afaan Oromo, Amharic and English; expand as needed.</p></article></section>
   <p className="lt-note">Translation requires a signed-in MEA BOKO account and the translator service configuration. Review important legal, medical or commercial translations with a qualified human translator.</p>
  </main>
 </div>;
}
