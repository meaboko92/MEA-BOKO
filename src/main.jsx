import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import GlobalServiceFinder from "./GlobalServiceFinder.jsx";
import SellRent from "./SellRent.jsx";
import EquipmentRental from "./EquipmentRental.jsx";
import EquipmentOwnerDashboard from "./EquipmentOwnerDashboard.jsx";
import DigitalAgreement from "./components/DigitalAgreement.jsx";
import SocialMedia from "./SocialMedia.jsx";
import TelegramBooster from "./TelegramBooster.jsx";
import LanguageTranslator from "./LanguageTranslator.jsx";
import MasterAdmin from "./MasterAdmin.jsx";
import ProductBuilder from "./ProductBuilder.jsx";
import PaymentReminders from "./PaymentReminders.jsx";
import VideoStudio from "./VideoStudio.jsx";
import DeveloperStudio from "./DeveloperStudio.jsx";
import CreativeStudio from "./CreativeStudio.jsx";
import CoffeeDepartment from "./CoffeeDepartment.jsx";
import MarketplaceHub from "./MarketplaceHub.jsx";
import SuperCentralDashboard from "./SuperCentralDashboard.jsx";
import GovernanceCenter from "./GovernanceCenter.jsx";
import DocumentStudio from "./DocumentStudio.jsx";
import AuthPage from "./AuthPage.jsx";
import { supabase } from "./lib/supabase.js";
import "./styles.css";

const implementedRoutes = new Set(["document-studio","sell-rent","construction-equipment","equipment-rental","equipment-owner","agreement","social-media","translator","product-builder","payment-reminders","video-studio","developer-studio","creative-studio","admin","coffee","telegram-booster","marketplace"]);
function moduleState(name){
 if(name==="MEA BOKO COFFEE") return {label:"Connected department",kind:"available"};
 const routes={"MEA BOKO MARKET":"marketplace","MEA BOKO SELL • BUY • RENT":"sell-rent","MEA BOKO CONSTRUCTION EQUIPMENT":"construction-equipment","MEA BOKO AGREEMENTS":"agreement","SOCIAL MEDIA DEPARTMENT":"social-media","MEA BOKO LANGUAGE AI":"translator","MEA BOKO DOCUMENT & FILE STUDIO":"document-studio","MEA BOKO PRODUCT BUILDER AI":"product-builder","MEA BOKO PAYMENT REMINDERS":"payment-reminders","MEA BOKO VIDEO STUDIO":"video-studio","MEA BOKO DEVELOPER STUDIO":"developer-studio","MEA BOKO CREATIVE STUDIO":"creative-studio","MEA BOKO COFFEE":"coffee"};
 if(name==="Master Admin") return {label:"Available",kind:"available"};
 return routes[name]&&implementedRoutes.has(routes[name])?{label:"Available",kind:"available"}:{label:"Planned",kind:"planned"};
}
const modules = [
 ["MEA GEBERE","Agricultural products, farmer and supplier discovery","Agriculture"],
 ["MEA BOKO MARKET","Buy, sell and discover business opportunities","Commerce"],
 ["MEA RIDE","Mobility, delivery and logistics services","Transport"],
 ["MEA JOBS","Job discovery and recruitment","Careers"],
 ["MEA LEARN","Training, export education and skills","Education"],
 ["MEAGRAM","Professional networking and community","Social"],
 ["MEAPAY","Approved payment service integrations","Finance"],
 ["MEA BOKO SELL • BUY • RENT","Property, vehicles and equipment listings","Marketplace"],
 ["MEA BOKO CONSTRUCTION EQUIPMENT","Buy, import, sell and request managed rental services for construction equipment","Marketplace"],
 ["MEA MINING","Mining opportunities and industry directory","Industry"],
 ["MEA CREATOR","Creator, podcast and promotion tools","Media"],
 ["MEA BOKO COFFEE","Coffee Ethiopia specialist department — connected to Central AI, with its own app and database","SUPER AI Department"],
 ["MEA BOKO AGREEMENTS","Business agreement drafts and approval workflows","Business Tools"],
 ["SOCIAL MEDIA DEPARTMENT","Page, channel, bot, content and publishing operations","SUPER AI Department"],
 ["MEA BOKO TELEGRAM BOOSTER AI","Manage Telegram bots, groups, channels, opt-in contacts and AI-assisted community workflows","SUPER AI Department"],
 ["MEA BOKO LANGUAGE AI","Translate text and business communication across languages","SUPER AI Department"],
 ["MEA BOKO DOCUMENT & FILE STUDIO","Create, edit, upload and download multilingual business documents and files","Business Tools"],
 ["MEA BOKO PRODUCT BUILDER AI","Turn product ideas into concepts, MVP plans and launch blueprints","SUPER AI Department"],
 ["MEA BOKO PAYMENT REMINDERS","Prepare customer and supplier reminders with approval controls","SUPER AI Department"],
 ["MEA BOKO VIDEO STUDIO","Prepare branded video projects and editing workflows","Media"],
 ["MEA BOKO DEVELOPER STUDIO","Build, test and manage software projects and integrations","Engineering"],
 ["MEA BOKO CREATIVE STUDIO","Create branded graphics, campaigns and social content","Creative"],
 ["MEA SHOPPING","Grocery, boutiques, local shops and delivery requests","Commerce"],
 ["MEA SHORTS & REELS","Short-form video discovery and publishing","Media"],
 ["MEA WORSHIP","Faith and community resources","Community"],
 ["SINGERZONE","Artist profiles and performance content","Media"],
 ["MEA SPORTS CLUB","Sports clubs, events and community updates","Sports"],
 ["MEA WOMEN","Women's services, learning and community resources","Services"],
 ["MEA MEN","Men's services, learning and community resources","Services"],
 ["MEA CREATIVE AWARDS","Creative award categories, submissions and reviews","Creative"],
 ["MEA EXPORTER & IMPORTER DIRECTORY","Opt-in global trade profiles and business inquiries","Global Trade"],
 ["MEA GLOBAL PRODUCT FINDER","Product and supplier discovery with map-based browsing","Global Trade"],
 ["MEA MARKETING DATABASE","Consent-based business and campaign records","Business Intelligence"],
 ["MEA BUSINESS LEADERS DATABASE","Public or consented professional business profiles","Business Intelligence"],
 ["MEA TRAINING ACADEMY","Structured export, business and professional training","Education"],
 ["MEA LOGISTICS","Freight, delivery and trade logistics discovery","Logistics"]
];

function App(){
 const [route,setRoute]=useState(window.location.hash.slice(1));
 const [session,setSession]=useState(null);
 const [authLoading,setAuthLoading]=useState(true);
 useEffect(()=>{
  let active=true;
  supabase.auth.getSession().then(({data,error})=>{if(!active)return;setSession(data.session||null);setAuthLoading(false);});
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next));
  return()=>{active=false;subscription.unsubscribe();};
 },[]);
 useEffect(()=>{const sync=()=>setRoute(window.location.hash.slice(1));window.addEventListener("hashchange",sync);return()=>window.removeEventListener("hashchange",sync);},[]);
 const protectedRoutes=new Set(["central-ai","governance","document-studio","equipment-rental","equipment-owner","agreement","social-media","translator","product-builder","payment-reminders","video-studio","developer-studio","creative-studio","admin","telegram-booster"]);
 useEffect(()=>{
  if(!authLoading && protectedRoutes.has(route) && !session){
   sessionStorage.setItem("mea-boko-auth-next",route);
   if(window.location.hash!=="#login"){window.location.hash="login";setRoute("login");}
  }
 },[route,session,authLoading]);
 const finishAuth=()=>{const next=sessionStorage.getItem("mea-boko-auth-next")||"modules";sessionStorage.removeItem("mea-boko-auth-next");window.location.hash=next;setRoute(next);};
 if(route==="login"||route==="register")return <AuthPage initialMode={route==="register"?"signup":"signin"} onSuccess={finishAuth} onCancel={()=>{window.location.hash="";setRoute("");}}/>;
 if(authLoading && protectedRoutes.has(route))return <div className="shell"><main><p>Checking your MEA BOKO session…</p></main></div>;
 if(protectedRoutes.has(route)&&!session)return <AuthPage onSuccess={finishAuth} onCancel={()=>{window.location.hash="";setRoute("");}}/>;
 if(route==="central-ai")return <SuperCentralDashboard/>;
 if(route==="governance")return <GovernanceCenter onBack={()=>{window.location.hash="admin";setRoute("admin");}}/>;
 if(route==="document-studio")return <DocumentStudio onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(route==="marketplace")return <MarketplaceHub onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(route==="coffee")return <CoffeeDepartment onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(route==="sell-rent")return <SellRent onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(route==="construction-equipment")return <SellRent initialCategory="Heavy machinery" onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(route==="equipment-rental")return <EquipmentRental onBack={()=>{window.location.hash="construction-equipment";setRoute("construction-equipment");}}/>;
 if(route==="equipment-owner")return <EquipmentOwnerDashboard onBack={()=>{window.location.hash="construction-equipment";setRoute("construction-equipment");}}/>;
 if(route==="agreement")return <DigitalAgreement/>;
 if(route==="social-media")return <SocialMedia onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(route==="telegram-booster")return <TelegramBooster onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(route==="translator")return <LanguageTranslator onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(route==="product-builder")return <ProductBuilder onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(route==="payment-reminders")return <PaymentReminders onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(route==="video-studio")return <VideoStudio onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(route==="developer-studio")return <DeveloperStudio onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(route==="creative-studio")return <CreativeStudio onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(route==="admin")return <MasterAdmin onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 if(!route)return <MarketplaceHub onBack={()=>{window.location.hash="modules";setRoute("modules");}}/>;
 return <div className="shell"><header className="topbar"><a className="brand" href="#"><span className="brand-mark">MB</span><span>MEA BOKO<small>SUPER APP</small></span></a><span className="status"><i/> FOUNDATION PHASE</span></header><main><section className="hero"><p className="eyebrow">ONE PLATFORM · MANY SERVICES</p><h1>Business, services<br/><em>connected.</em></h1><p className="intro">A unified digital platform built in Ethiopia, designed to connect businesses, communities and services locally and globally.</p><div className="hero-actions"><a className="primary" href="#central-ai">Open Central AI dashboard</a><a className="secondary" href="#modules">Explore modules</a><a className="secondary" href="https://github.com/meaboko92/MEA-BOKO">GitHub repository ↗</a><a className="secondary" href="#admin">MASTER ADMIN ↗</a><a className="secondary" href="#governance">GOVERNANCE CENTER ↗</a><a className="secondary" href="#login">SIGN IN ↗</a><a className="secondary" href="#register">CREATE ACCOUNT ↗</a></div></section><section className="ai-panel"><div className="ai-icon">✦</div><div><p className="eyebrow">CENTRAL INTELLIGENCE</p><h2>MEA BOKO SUPER AI</h2><p>Your central AI is available through the connected Telegram bot. Website chat is being connected separately.</p><div className="ai-department-actions"><a className="telegram-cta" href="https://t.me/KIdbrokerage_bot" target="_blank" rel="noreferrer">CHAT WITH MEA BOKO AI ON TELEGRAM ↗</a><a className="telegram-cta" href="#social-media">OPEN SOCIAL MEDIA DEPARTMENT ↗</a><a className="telegram-cta" href="#admin">OPEN MASTER ADMIN DASHBOARD ↗</a><a className="telegram-cta" href="#governance">OPEN GOVERNANCE & CONTROL CENTER ↗</a><a className="telegram-cta" href="#product-builder">OPEN PRODUCT BUILDER AI ↗</a><a className="telegram-cta" href="#document-studio">OPEN DOCUMENT & FILE STUDIO ↗</a><a className="telegram-cta" href="#coffee">OPEN COFFEE ETHIOPIA DEPARTMENT ↗</a></div></div><span className="tag">TELEGRAM ACTIVE</span></section><section id="modules" className="modules"><div className="section-heading"><div><p className="eyebrow">THE ECOSYSTEM</p><h2>Platform modules</h2></div><span>{modules.length} modules in the master catalog</span></div><div className="module-grid">{modules.map(([name,desc,type],i)=><article className="module" key={name}><div className="module-top"><span className="module-num">{String(i+1).padStart(2,"0")}</span><span className="module-type">{type}</span><span className={"module-state "+moduleState(name).kind}>{moduleState(name).label}</span></div><h3>{name}</h3><p>{desc}</p>{name==="MEA BOKO MARKET"?<a className="module-open" href="#marketplace">OPEN MEA BOKO MARKETPLACE →</a>:name==="MEA BOKO SELL • BUY • RENT"?<a className="module-open" href="#sell-rent">OPEN SELL • BUY • RENT →</a>:name==="MEA BOKO CONSTRUCTION EQUIPMENT"?<><a className="module-open" href="#construction-equipment">OPEN EQUIPMENT MARKETPLACE →</a><a className="module-open" href="#equipment-rental">REQUEST MANAGED RENTAL →</a><a className="module-open" href="#equipment-owner">EQUIPMENT OWNER DASHBOARD →</a></>:name==="MEA BOKO AGREEMENTS"?<a className="module-open" href="#agreement">OPEN AGREEMENT FORM →</a>:name==="SOCIAL MEDIA DEPARTMENT"?<a className="module-open" href="#social-media">OPEN SUPER AI DEPARTMENT →</a>:name==="MEA BOKO TELEGRAM BOOSTER AI"?<a className="module-open" href="#telegram-booster">OPEN TELEGRAM BOOSTER →</a>:name==="MEA BOKO LANGUAGE AI"?<a className="module-open" href="#translator">OPEN LANGUAGE TRANSLATOR →</a>:name==="MEA BOKO DOCUMENT & FILE STUDIO"?<a className="module-open" href="#document-studio">OPEN DOCUMENT & FILE STUDIO →</a>:name==="MEA BOKO PRODUCT BUILDER AI"?<a className="module-open" href="#product-builder">OPEN PRODUCT BUILDER AI →</a>:name==="MEA BOKO PAYMENT REMINDERS"?<a className="module-open" href="#payment-reminders">OPEN REMINDER DEPARTMENT →</a>:name==="MEA BOKO VIDEO STUDIO"?<a className="module-open" href="#video-studio">OPEN VIDEO STUDIO →</a>:name==="MEA BOKO DEVELOPER STUDIO"?<a className="module-open" href="#developer-studio">OPEN DEVELOPER STUDIO →</a>:name==="MEA BOKO CREATIVE STUDIO"?<a className="module-open" href="#creative-studio">OPEN CREATIVE STUDIO →</a>:name==="MEA BOKO COFFEE"?<a className="module-open" href="#coffee">OPEN COFFEE DEPARTMENT →</a>:<span className="module-foot">MODULE BLUEPRINT <b>↗</b></span>}</article>)}</div></section><GlobalServiceFinder/><section className="boundary"><strong>Connected specialist department · independent infrastructure</strong><p>COFDEE / MEA BOKO Coffee Ethiopia is coordinated from Central AI through a dedicated department hub. Its app, repository, database, Edge Functions and Coffee Telegram bot remain separate and authoritative.</p></section></main><footer><span>© {new Date().getFullYear()} MEA BOKO</span><span>ETHIOPIA FIRST · BUILT FOR GLOBAL REACH</span></footer></div>;
}
if("serviceWorker" in navigator&&import.meta.env.PROD){window.addEventListener("load",()=>navigator.serviceWorker.register(import.meta.env.BASE_URL+"sw.js").catch(()=>{}));}
createRoot(document.getElementById("root")).render(<React.StrictMode><App/></React.StrictMode>);
