import { useEffect, useState, type CSSProperties } from "react";
import WalletPanel from "./components/WalletPanel";
import AdvertisePanel from "./components/AdvertisePanel";

const cities = ["Lagos","Nairobi","Accra","London","Cape Town","Dubai","Kigali","Toronto","Dakar","New York","Cairo","Paris"];
const categories = [
 {name:"Phones & electronics",sub:"Devices and accessories",photo:"img/phones.jpg",accent:"#38E1FF",art:<><rect className="f" x="29" y="8" width="38" height="80" rx="9"/><rect x="35" y="16" width="26" height="58" rx="3"/><path d="M42 82h12M40 34h16M40 44h10M12 28c-4 14-4 26 0 40M84 28c4 14 4 26 0 40" /></>},
 {name:"Fashion",sub:"Style for every day",photo:"img/fashion.jpg",accent:"#FF6BA8",art:<><path d="M48 26a6 6 0 1 0-6-6M48 26v6"/><path className="f" d="M48 32 12 58a5 5 0 0 0 3 9h66a5 5 0 0 0 3-9z"/><path className="s" d="M24 60h48"/></>},
 {name:"Home & living",sub:"Make a space yours",photo:"img/home.jpg",accent:"#F9A008",art:<><rect className="f" x="18" y="34" width="60" height="26" rx="9"/><rect className="f" x="8" y="48" width="80" height="22" rx="8"/><path d="M20 70v8M76 70v8M34 36v22M62 36v22"/></>},
 {name:"Vehicles",sub:"Find your next ride",photo:"img/vehicles.jpg",accent:"#FF7A59",art:<><path className="f" d="M8 62V50l9-4 13-15h34l16 15 8 4v12z"/><path className="s" d="M33 35h13v12H21zM51 35h12l11 12H51z"/><circle className="f" cx="28" cy="64" r="9"/><circle className="f" cx="68" cy="64" r="9"/></>},
 {name:"Computers",sub:"Work, create, play",photo:"img/computers.jpg",accent:"#7C9CFF",art:<><rect className="f" x="16" y="18" width="64" height="44" rx="5"/><rect x="22" y="24" width="52" height="32" rx="2"/><path className="f" d="M6 70h84l-6 8H12z"/><path className="s" d="M30 34l8 6-8 6M44 46h14"/></>},
 {name:"Beauty & care",sub:"Everyday essentials",photo:"img/beauty.jpg",accent:"#E56BFF",art:<><rect className="f" x="30" y="52" width="24" height="30" rx="3"/><rect className="f" x="33" y="38" width="18" height="14" rx="2"/><path className="f" d="M34 38V26l16-10v22z"/><path d="M72 14l3 9 9 3-9 3-3 9-3-9-9-3 9-3zM70 62l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></>},
 {name:"Food & groceries",sub:"Things for your table",photo:"img/food.jpg",accent:"#3DDC97",art:<><path className="f" d="M12 38h72l-7 42H19z"/><path d="M28 38l12-20M68 38L56 18M36 48v22M48 48v22M60 48v22"/></>}
];

export default function App() {
 const [dark,setDark] = useState(true);
 const [menu,setMenu] = useState(false);
 const [walletOpen,setWalletOpen] = useState(false);
 const [advertiseOpen,setAdvertiseOpen] = useState(false);
 const [query,setQuery] = useState("");
 useEffect(()=>{try{setDark((localStorage.getItem("sunnet-theme")||"dark")==="dark")}catch{}},[]);
 useEffect(()=>{const theme=dark?"dark":"light";document.documentElement.dataset.theme=theme;try{localStorage.setItem("sunnet-theme",theme)}catch{}},[dark]);
 useEffect(()=>{if(new URLSearchParams(location.search).get("wallet")==="1")setWalletOpen(true)},[]);
 useEffect(()=>{
  const els=document.querySelectorAll(".head,.step,.cat,.feat,.global,.cta .wrap");els.forEach(e=>e.classList.add("reveal"));
  if(!("IntersectionObserver" in window)){els.forEach(e=>e.classList.add("in"));return}
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});
  els.forEach(e=>io.observe(e));return()=>io.disconnect();
 },[]);
 useEffect(()=>{
  const c=document.getElementById("net") as HTMLCanvasElement|null;if(!c||window.matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const ctx=c.getContext("2d");if(!ctx)return;let w=0,h=0,pts:{x:number;y:number;vx:number;vy:number;o:boolean}[]=[],mx=-999,my=-999,raf=0,dpr=Math.min(window.devicePixelRatio||1,2);
  const size=()=>{const r=c.parentElement!.getBoundingClientRect();w=r.width;h=r.height;c.width=w*dpr;c.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);const n=Math.round(Math.min(60,w*h/22000));pts=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,o:Math.random()<.2}))};
  const move=(e:PointerEvent)=>{const r=c.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top};
  const leave=()=>{mx=my=-999};size();window.addEventListener("resize",size);c.parentElement?.addEventListener("pointermove",move);c.parentElement?.addEventListener("pointerleave",leave);
  const tick=()=>{const isDark=document.documentElement.dataset.theme==="dark",base=isDark?"56,225,255":"11,27,59";ctx.clearRect(0,0,w,h);pts.forEach((p,i)=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>w)p.vx*=-1;if(p.y<0||p.y>h)p.vy*=-1;for(let j=i+1;j<pts.length;j++){const q=pts[j],dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);if(d<130){ctx.strokeStyle="rgba("+base+","+(.22*(1-d/130))+")";ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}const md=Math.hypot(p.x-mx,p.y-my);if(md<150){ctx.strokeStyle="rgba(249,160,8,"+(.5*(1-md/150))+")";ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mx,my);ctx.stroke()}ctx.fillStyle=p.o?"rgba(249,160,8,.9)":"rgba("+base+",.7)";ctx.beginPath();ctx.arc(p.x,p.y,p.o?2.4:1.6,0,Math.PI*2);ctx.fill()});raf=requestAnimationFrame(tick)};tick();
  return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",size);c.parentElement?.removeEventListener("pointermove",move);c.parentElement?.removeEventListener("pointerleave",leave)};
 },[]);
 useEffect(()=>{document.querySelectorAll<HTMLElement>(".cat[data-photo]").forEach(c=>{const img=new Image();img.onload=()=>{const ph=c.querySelector<HTMLElement>(".ph");if(ph)ph.style.backgroundImage="url("+img.src+")";c.classList.add("has-photo")};img.src=c.dataset.photo||""})},[]);
 return <div className="sunnet-app">
  <header className="site-header"><div className="wrap"><div className="bar">
   <a className="brand" href="/" aria-label="SUNNET home"><img src="/sunnet-app-icon.png" alt="" onError={e=>{e.currentTarget.style.display="none"}}/><b>SUNNET<i>.</i></b></a>
   <nav className={menu?"nav open":"nav"} id="nav" aria-label="Main navigation"><a href="#explore" onClick={()=>setMenu(false)}>Explore</a><a href="/auctions.html">Auctions</a><a href="#how-it-works" onClick={()=>setMenu(false)}>How it works</a><a href="#our-story" onClick={()=>setMenu(false)}>Our story</a><a href="#business" onClick={()=>setMenu(false)}>For business</a></nav>
   <div className="actions"><button className="icon-btn" onClick={()=>setDark(v=>!v)} aria-label="Switch theme">{dark?"☀":"☾"}</button><a className="login" href="/auth.html" style={{fontSize:14,fontWeight:700,padding:"0 8px"}}>Log in</a><a className="btn btn-dark start" href="/auth.html">Get started ↗</a><button className="icon-btn menu" onClick={()=>setMenu(v=>!v)} aria-label="Open navigation" aria-expanded={menu}>{menu?"×":"☰"}</button></div>
  </div></div></header>
  <main>
   <section className="hero"><canvas id="net" aria-hidden="true"/><div className="wrap hero-grid">
    <div><span className="tag">SYSTEM ONLINE · A marketplace without borders</span><h1>Find more.<br/>Sell more.<br/><em>Go further.</em></h1><p className="lead">A connected marketplace to discover great products, reach customers across borders and grow your ideas into opportunity.</p>
     <form className="search" action="/marketplace.html" role="search"><input type="search" name="q" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search phones, fashion, home…" aria-label="Search the marketplace"/><button className="btn btn-dark" type="submit">Search</button></form>
     <div className="chips"><a href="/marketplace.html">Phones</a><a href="/marketplace.html">Fashion</a><a href="/marketplace.html">Vehicles</a><a href="/auctions.html">Live auctions</a></div>
     <div className="hud"><span>ALWAYS ON</span><span>CROSS-BORDER</span><span>BUILT TO SCALE</span></div>
    </div>
    <div className="bento" aria-label="SUNNET highlights"><div className="tile t-logo pat"><small>CONNECTED BY OPPORTUNITY</small><div className="orb"><img src="/sunnet-app-icon.png" alt="SUNNET logo" onError={e=>{e.currentTarget.style.display="none"}}/></div><small>ONE PLACE. MORE POSSIBILITIES.</small></div><div className="tile t-route pat"><small>CROSS-BORDER</small><h3>Lagos → London</h3><p>Local ambition, global reach.</p></div><div className="tile t-list"><b>Buy.</b><b>Sell.</b><b>Advertise.</b><b>Grow.</b></div><a className="tile t-green pat" href="/auth.html"><h3>Start selling<br/>in minutes</h3><span>↗</span></a></div>
   </div></section>
   <div className="marquee" aria-hidden="true"><div className="track">{[...cities,...cities].map((city,i)=><span key={i}>{city}</span>)}</div></div>
   <section className="section" id="how-it-works"><div className="wrap"><div className="head"><div><span className="eyebrow">Make your move</span><h2>There’s a place for<br/>your next move.</h2></div><p>Whether you’re searching, selling or scaling, SUNNET brings it all together.</p></div><div className="steps">
    <article className="step"><div className="n">01</div><h3>Discover</h3><p>Explore products across categories and connect with sellers who have what you need.</p><a href="/marketplace.html">Explore marketplace ↗</a></article>
    <article className="step"><div className="n">02</div><h3>Sell</h3><p>Create your seller presence, publish listings and manage your activity in one place.</p><a href="/auth.html">Start selling ↗</a></article>
    <article className="step"><div className="n">03</div><h3>Advertise</h3><p>Promote your listings so more potential customers find your offer.</p><a href="/auth.html" onClick={e=>{e.preventDefault();setAdvertiseOpen(true)}}>Explore advertising ↗</a></article>
   </div></div></section>
   <section className="section explore-section" id="explore"><div className="wrap"><div className="head"><div><span className="eyebrow">Explore the marketplace</span><h2>Good finds live here.</h2></div><p>From everyday essentials to the things you’ve been searching for.</p></div><div className="cats">
    {categories.map((c,i)=><a key={c.name} className={"cat "+(i===0?"big":"")} href={"/marketplace.html?category="+encodeURIComponent(c.name)} style={{"--a":c.accent} as CSSProperties}><span className="ph"/><svg className="art" viewBox="0 0 96 96" aria-hidden="true">{c.art}</svg><div><b>{c.name}</b><small>{c.sub}</small></div></a>)}
   </div></div></section>
   <section className="section story-section" id="our-story"><div className="wrap"><div className="global"><div><span className="eyebrow" style={{color:"#F7C56C"}}>Our vision</span><h2>Rooted in connection.<br/>Made for everywhere.</h2><p>SUNNET brings a global outlook to a simple idea: opportunity grows when people can find each other. We’re building a marketplace where local ambition can reach further.</p><a className="btn vision-btn" href="/marketplace.html">Discover SUNNET ↗</a></div><div className="feats"><div className="feat"><i>◎</i><div><b>Global by design</b><span>Buy and sell beyond your own city.</span></div></div><div className="feat"><i>★</i><div><b>Local first</b><span>Start close to home. Grow without limits.</span></div></div><div className="feat"><i>⚑</i><div><b>Open to everyone</b><span>Shoppers, sellers and growing businesses.</span></div></div></div></div></div></section>
   <section className="cta" id="business"><div className="wrap"><span className="eyebrow">For sellers and businesses</span><h2>Your next customer could be one click away.</h2><div className="cta-row"><a className="btn btn-dark" href="/auth.html">Create your account ↗</a><a className="btn btn-line" href="/marketplace.html">Browse first</a></div><button className="wallet-access" onClick={()=>setWalletOpen(true)}>Open SUNNET wallet</button></div></section>
  </main>
  <div className="kente"/>
  <footer className="footer"><div className="wrap"><div className="f-top"><div><a className="f-brand" href="/"><img src="/sunnet-app-icon.png" alt=""/><b>SUNNET<i>.</i></b></a><p className="f-tag">BUY. SELL. ADVERTISE. GROW.</p></div><nav className="f-links" aria-label="Footer navigation"><a href="/marketplace.html">Marketplace</a><a href="/auth.html">Create account</a><a href="#our-story">Our story</a><a href="#business">For business</a><button onClick={()=>setWalletOpen(true)}>Wallet</button></nav></div><div className="f-bot"><span>© 2026 SUNNET. All rights reserved.</span><span>One name. Endless possibilities.</span><span>Created by <a href="https://paxora.icu" target="_blank" rel="noopener noreferrer">Paxora</a>.</span></div></div></footer>
  {walletOpen&&<WalletPanel onClose={()=>setWalletOpen(false)}/>}
  {advertiseOpen&&<AdvertisePanel onClose={()=>setAdvertiseOpen(false)} onOpenWallet={()=>{setAdvertiseOpen(false);setWalletOpen(true)}}/>}
 </div>;
}
